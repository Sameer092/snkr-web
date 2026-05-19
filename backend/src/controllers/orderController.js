const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');
const { sendEmail, emailTemplates } = require('../utils/email');

const SHIPPING_RATES = {
  standard: { label: 'Standard (5-7 days)', cost: 9.99 },
  express: { label: 'Express (2-3 days)', cost: 19.99 },
  overnight: { label: 'Overnight', cost: 34.99 },
};

const FREE_SHIPPING_THRESHOLD = 150;

exports.createPaymentIntent = catchAsync(async (req, res) => {
  const { items, couponCode, shippingMethod = 'standard' } = req.body;

  if (!items || items.length === 0) throw ApiError.badRequest('No items provided');

  // Validate and calculate prices server-side
  let subtotal = 0;
  const validatedItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) throw ApiError.notFound(`Product not found: ${item.productId}`);
    if (!product.isAvailable) throw ApiError.badRequest(`${product.title} is no longer available`);

    const variant = product.variants.find(v => v.size === item.size);
    if (!variant || variant.stock < item.quantity) {
      throw ApiError.badRequest(`Insufficient stock for ${product.title} in size ${item.size}`);
    }

    const price = product.salePrice || product.price;
    subtotal += price * item.quantity;

    validatedItems.push({
      product: product._id,
      title: product.title,
      brand: product.brand,
      image: product.images[0]?.url || '',
      size: item.size,
      price,
      quantity: item.quantity,
      subtotal: price * item.quantity,
    });
  }

  // Apply coupon
  let discount = 0;
  let couponData = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon && coupon.isValidForUser(req.user._id)) {
      discount = coupon.calculateDiscount(subtotal);
      couponData = { code: coupon.code, discountAmount: discount };
    }
  }

  // Calculate shipping
  const shippingRate = SHIPPING_RATES[shippingMethod] || SHIPPING_RATES.standard;
  const shippingCost = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : shippingRate.cost;

  // Tax (example 8%)
  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * 0.08 * 100) / 100;
  const totalPrice = Math.round((taxableAmount + shippingCost + tax) * 100) / 100;

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(totalPrice * 100),
    currency: 'usd',
    metadata: {
      userId: req.user._id.toString(),
      couponCode: couponCode || '',
      shippingMethod,
    },
    automatic_payment_methods: { enabled: true },
  });

  ApiResponse.success(res, {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    breakdown: { subtotal, discount, shippingCost, tax, totalPrice, couponData },
    items: validatedItems,
  });
});

exports.createOrder = catchAsync(async (req, res) => {
  const {
    paymentIntentId, items, shippingAddress, shippingMethod = 'standard',
    couponCode, subtotal, shippingCost, tax, discount, totalPrice,
  } = req.body;

  // Verify payment intent
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (paymentIntent.status !== 'succeeded') {
    throw ApiError.badRequest('Payment has not been completed');
  }

  if (paymentIntent.metadata.userId !== req.user._id.toString()) {
    throw ApiError.forbidden('Payment intent does not belong to this user');
  }

  // Deduct stock for each item
  for (const item of items) {
    const result = await Product.findOneAndUpdate(
      {
        _id: item.product,
        'variants.size': item.size,
        'variants.stock': { $gte: item.quantity },
      },
      {
        $inc: {
          'variants.$.stock': -item.quantity,
          soldCount: item.quantity,
        },
      }
    );

    if (!result) {
      throw ApiError.conflict(`Stock issue for ${item.title} size ${item.size}`);
    }
  }

  // Update total stock for products
  const productIds = [...new Set(items.map(i => i.product))];
  for (const productId of productIds) {
    const product = await Product.findById(productId);
    const total = product.variants.reduce((acc, v) => acc + v.stock, 0);
    await Product.findByIdAndUpdate(productId, {
      totalStock: total,
      isAvailable: total > 0,
    });
  }

  // Build coupon data
  let couponData;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon) {
      couponData = { code: coupon.code, discountAmount: discount };
      await Coupon.findByIdAndUpdate(coupon._id, {
        $inc: { usageCount: 1 },
        $push: { usedBy: req.user._id },
      });
    }
  }

  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod: 'stripe',
    paymentStatus: 'paid',
    paymentIntentId,
    chargeId: paymentIntent.latest_charge,
    orderStatus: 'confirmed',
    subtotal,
    shippingCost,
    tax,
    discount: discount || 0,
    totalPrice,
    coupon: couponData,
    shippingMethod,
  });

  // Send order confirmation email
  try {
    const user = await User.findById(req.user._id);
    const template = emailTemplates.orderConfirmation(user.name, order);
    await sendEmail({ to: user.email, ...template });
  } catch {
    // non-fatal
  }

  // Emit socket event
  req.io?.to(`user:${req.user._id}`).emit('order:created', { orderId: order._id, orderNumber: order.orderNumber });
  req.io?.to('admin').emit('admin:new-order', { orderId: order._id, orderNumber: order.orderNumber, total: totalPrice });

  ApiResponse.created(res, { order }, 'Order placed successfully');
});

exports.getMyOrders = catchAsync(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const filter = { user: req.user._id };
  if (status) filter.orderStatus = status;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  ApiResponse.paginated(res, orders, {
    currentPage: pageNum,
    totalPages: Math.ceil(total / limitNum),
    totalOrders: total,
  });
});

exports.getOrder = catchAsync(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('items.product', 'slug images');

  if (!order) throw ApiError.notFound('Order not found');

  ApiResponse.success(res, { order });
});

exports.cancelOrder = catchAsync(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });

  if (!order) throw ApiError.notFound('Order not found');

  const cancellableStatuses = ['pending', 'confirmed', 'processing'];
  if (!cancellableStatuses.includes(order.orderStatus)) {
    throw ApiError.badRequest('Order cannot be cancelled at this stage');
  }

  // Refund via Stripe
  if (order.paymentStatus === 'paid' && order.paymentIntentId) {
    const refund = await stripe.refunds.create({
      payment_intent: order.paymentIntentId,
      reason: 'requested_by_customer',
    });

    order.refundAmount = order.totalPrice;
    order.refundedAt = new Date();
    order.paymentStatus = 'refunded';
  }

  // Restore stock
  for (const item of order.items) {
    await Product.findOneAndUpdate(
      { _id: item.product, 'variants.size': item.size },
      {
        $inc: {
          'variants.$.stock': item.quantity,
          soldCount: -item.quantity,
        },
      }
    );
  }

  order.orderStatus = 'cancelled';
  await order.save();

  req.io?.to(`user:${req.user._id}`).emit('order:cancelled', { orderId: order._id });

  ApiResponse.success(res, { order }, 'Order cancelled and refund initiated');
});

exports.requestReturn = catchAsync(async (req, res) => {
  const { reason } = req.body;

  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });

  if (!order) throw ApiError.notFound('Order not found');
  if (order.orderStatus !== 'delivered') throw ApiError.badRequest('Only delivered orders can be returned');

  const deliveredDate = order.deliveredAt;
  const daysSinceDelivery = (Date.now() - deliveredDate) / (1000 * 60 * 60 * 24);
  if (daysSinceDelivery > 30) throw ApiError.badRequest('Return window has expired (30 days)');

  order.orderStatus = 'return_requested';
  order.returnReason = reason;
  await order.save();

  ApiResponse.success(res, { order }, 'Return request submitted');
});

// Admin controllers
exports.getAllOrders = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, status, paymentStatus, search, startDate, endDate } = req.query;

  const filter = {};
  if (status) filter.orderStatus = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (search) filter.orderNumber = { $regex: search, $options: 'i' };
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('user', 'name email')
      .lean(),
    Order.countDocuments(filter),
  ]);

  ApiResponse.paginated(res, orders, {
    currentPage: pageNum,
    totalPages: Math.ceil(total / limitNum),
    totalOrders: total,
  });
});

exports.updateOrderStatus = catchAsync(async (req, res) => {
  const { status, trackingNumber, trackingUrl, note } = req.body;
  const { id } = req.params;

  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) throw ApiError.notFound('Order not found');

  order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (trackingUrl) order.trackingUrl = trackingUrl;
  if (status === 'delivered') order.deliveredAt = new Date();

  await order.save();

  req.io?.to(`user:${order.user._id}`).emit('order:status-update', {
    orderId: order._id,
    status,
    trackingNumber,
  });

  ApiResponse.success(res, { order }, 'Order status updated');
});

exports.getAnalytics = catchAsync(async (req, res) => {
  const { period = '30d' } = req.query;

  const days = parseInt(period) || 30;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [
    totalRevenue, totalOrders, ordersByStatus, dailyRevenue, topProducts,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: startDate } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: startDate } }),
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: startDate } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          title: { $first: '$items.title' },
          revenue: { $sum: '$items.subtotal' },
          unitsSold: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
    ]),
  ]);

  ApiResponse.success(res, {
    totalRevenue: totalRevenue[0]?.total || 0,
    totalOrders,
    ordersByStatus,
    dailyRevenue,
    topProducts,
  });
});
