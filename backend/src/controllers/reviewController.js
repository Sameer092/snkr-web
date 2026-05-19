const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');
const { uploadImage } = require('../config/cloudinary');
const { cache } = require('../config/redis');

exports.createReview = catchAsync(async (req, res) => {
  const { productId, rating, title, comment, fit, comfort, quality } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound('Product not found');

  const existingReview = await Review.findOne({ user: req.user._id, product: productId });
  if (existingReview) throw ApiError.conflict('You have already reviewed this product');

  // Verify purchase
  const purchase = await Order.findOne({
    user: req.user._id,
    'items.product': productId,
    orderStatus: 'delivered',
    paymentStatus: 'paid',
  });

  let images = [];
  if (req.files && req.files.length > 0) {
    const uploadPromises = req.files.slice(0, 3).map(async (file) => {
      const b64 = Buffer.from(file.buffer).toString('base64');
      const dataURI = `data:${file.mimetype};base64,${b64}`;
      const result = await uploadImage(dataURI, 'sneakers/reviews');
      return { url: result.secure_url, publicId: result.public_id };
    });
    images = await Promise.all(uploadPromises);
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    order: purchase?._id,
    rating,
    title,
    comment,
    fit,
    comfort,
    quality,
    images,
    isVerifiedPurchase: !!purchase,
  });

  await cache.del(`product:${product.slug}`);

  const populated = await Review.findById(review._id).populate('user', 'name avatar');

  ApiResponse.created(res, { review: populated }, 'Review submitted successfully');
});

exports.getProductReviews = catchAsync(async (req, res) => {
  const { productId } = req.params;
  const { page = 1, limit = 10, sort = '-createdAt', rating } = req.query;

  const filter = { product: productId, isApproved: true };
  if (rating) filter.rating = parseInt(rating);

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const sortOptions = {
    '-createdAt': { createdAt: -1 },
    '-helpfulVotes': { helpfulVotes: -1 },
    'rating-high': { rating: -1 },
    'rating-low': { rating: 1 },
  };

  const [reviews, total, ratingBreakdown] = await Promise.all([
    Review.find(filter)
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('user', 'name avatar')
      .lean(),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: { product: require('mongoose').Types.ObjectId.createFromHexString(productId), isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]),
  ]);

  ApiResponse.paginated(res, reviews, {
    currentPage: pageNum,
    totalPages: Math.ceil(total / limitNum),
    totalReviews: total,
    ratingBreakdown,
  });
});

exports.voteHelpful = catchAsync(async (req, res) => {
  const { id } = req.params;

  const review = await Review.findByIdAndUpdate(id, { $inc: { helpfulVotes: 1 } }, { new: true });
  if (!review) throw ApiError.notFound('Review not found');

  ApiResponse.success(res, { helpfulVotes: review.helpfulVotes });
});

exports.deleteReview = catchAsync(async (req, res) => {
  const { id } = req.params;

  const review = await Review.findOne({ _id: id, user: req.user._id });
  if (!review && req.user.role !== 'admin') throw ApiError.notFound('Review not found');

  const targetReview = review || await Review.findById(id);
  if (!targetReview) throw ApiError.notFound('Review not found');

  await targetReview.deleteOne();

  ApiResponse.success(res, null, 'Review deleted');
});
