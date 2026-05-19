const Coupon = require('../models/Coupon');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');

exports.validateCoupon = catchAsync(async (req, res) => {
  const { code, orderAmount } = req.body;

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  if (!coupon) throw ApiError.notFound('Coupon not found');
  if (!coupon.isValidForUser(req.user._id)) {
    if (coupon.isExpired) throw ApiError.badRequest('Coupon has expired');
    if (coupon.isUsageLimitReached) throw ApiError.badRequest('Coupon usage limit reached');
    if (!coupon.isActive) throw ApiError.badRequest('Coupon is not active');
    throw ApiError.badRequest('Coupon is no longer valid for your account');
  }

  if (orderAmount < coupon.minOrderAmount) {
    throw ApiError.badRequest(`Minimum order amount of $${coupon.minOrderAmount} required`);
  }

  const discountAmount = coupon.calculateDiscount(orderAmount);

  ApiResponse.success(res, {
    coupon: {
      code: coupon.code,
      type: coupon.type,
      discount: coupon.discount,
      discountAmount,
      description: coupon.description,
      freeShipping: coupon.type === 'free_shipping',
    },
  });
});

exports.getCoupons = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, isActive } = req.query;
  const filter = {};
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [coupons, total] = await Promise.all([
    Coupon.find(filter)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit)),
    Coupon.countDocuments(filter),
  ]);

  ApiResponse.paginated(res, coupons, {
    currentPage: parseInt(page),
    totalPages: Math.ceil(total / parseInt(limit)),
    total,
  });
});

exports.createCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  ApiResponse.created(res, { coupon }, 'Coupon created');
});

exports.updateCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) throw ApiError.notFound('Coupon not found');
  ApiResponse.success(res, { coupon }, 'Coupon updated');
});

exports.deleteCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw ApiError.notFound('Coupon not found');
  ApiResponse.success(res, null, 'Coupon deleted');
});
