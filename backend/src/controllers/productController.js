const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');
const { uploadImage, deleteImage } = require('../config/cloudinary');
const { cache } = require('../config/redis');

const CACHE_TTL = 300; // 5 minutes

exports.getProducts = catchAsync(async (req, res) => {
  const {
    page = 1, limit = 20, sort = '-createdAt', q,
    brand, category, gender, minPrice, maxPrice,
    size, color, isFeatured, isNewArrival, isBestSeller, isFlashSale,
  } = req.query;

  const cacheKey = `products:${JSON.stringify(req.query)}`;
  const cached = await cache.get(cacheKey);
  if (cached) return ApiResponse.paginated(res, cached.data, cached.pagination);

  const filter = { isAvailable: true };

  if (q) {
    filter.$text = { $search: q };
  }

  if (brand) filter.brand = { $in: brand.split(',') };
  if (category) filter.category = { $in: category.split(',') };
  if (gender) filter.gender = gender;
  if (isFeatured === 'true') filter.isFeatured = true;
  if (isNewArrival === 'true') filter.isNewArrival = true;
  if (isBestSeller === 'true') filter.isBestSeller = true;
  if (isFlashSale === 'true') filter.isFlashSale = true;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (size) {
    filter['variants'] = { $elemMatch: { size: { $in: size.split(',') }, stock: { $gt: 0 } } };
  }

  if (color) {
    filter.colors = { $in: color.split(',') };
  }

  const sortOptions = {
    '-createdAt': { createdAt: -1 },
    'createdAt': { createdAt: 1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    '-soldCount': { soldCount: -1 },
    '-ratings.average': { 'ratings.average': -1 },
  };

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .select('-__v')
      .lean(),
    Product.countDocuments(filter),
  ]);

  const pagination = {
    currentPage: pageNum,
    totalPages: Math.ceil(total / limitNum),
    totalProducts: total,
    limit: limitNum,
    hasNextPage: pageNum < Math.ceil(total / limitNum),
    hasPrevPage: pageNum > 1,
  };

  await cache.set(cacheKey, { data: products, pagination }, CACHE_TTL);

  ApiResponse.paginated(res, products, pagination);
});

exports.getProduct = catchAsync(async (req, res) => {
  const { slug } = req.params;

  const cacheKey = `product:${slug}`;
  const cached = await cache.get(cacheKey);
  if (cached) return ApiResponse.success(res, { product: cached });

  const product = await Product.findOne({ slug }).lean();
  if (!product) throw ApiError.notFound('Product not found');

  // Increment view count (fire and forget)
  Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } }).exec();

  await cache.set(cacheKey, product, CACHE_TTL);

  ApiResponse.success(res, { product });
});

exports.createProduct = catchAsync(async (req, res) => {
  const productData = req.body;

  // Handle image uploads
  if (req.files && req.files.length > 0) {
    const uploadPromises = req.files.map(async (file, index) => {
      const b64 = Buffer.from(file.buffer).toString('base64');
      const dataURI = `data:${file.mimetype};base64,${b64}`;
      const result = await uploadImage(dataURI, 'sneakers/products');
      return {
        url: result.secure_url,
        publicId: result.public_id,
        isPrimary: index === 0,
        alt: productData.title,
      };
    });

    productData.images = await Promise.all(uploadPromises);
  }

  const product = await Product.create(productData);

  await cache.delPattern('products:*');

  ApiResponse.created(res, { product }, 'Product created successfully');
});

exports.updateProduct = catchAsync(async (req, res) => {
  const { id } = req.params;

  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found');

  if (req.files && req.files.length > 0) {
    const uploadPromises = req.files.map(async (file, index) => {
      const b64 = Buffer.from(file.buffer).toString('base64');
      const dataURI = `data:${file.mimetype};base64,${b64}`;
      const result = await uploadImage(dataURI, 'sneakers/products');
      return {
        url: result.secure_url,
        publicId: result.public_id,
        isPrimary: index === 0,
        alt: req.body.title || product.title,
      };
    });

    const newImages = await Promise.all(uploadPromises);
    req.body.images = [...(product.images || []), ...newImages];
  }

  const updated = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  await cache.delPattern('products:*');
  await cache.del(`product:${product.slug}`);

  ApiResponse.success(res, { product: updated }, 'Product updated');
});

exports.deleteProduct = catchAsync(async (req, res) => {
  const { id } = req.params;

  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found');

  // Delete images from cloudinary
  const deletePromises = product.images
    .filter(img => img.publicId)
    .map(img => deleteImage(img.publicId));
  await Promise.allSettled(deletePromises);

  await Product.findByIdAndDelete(id);

  await cache.delPattern('products:*');
  await cache.del(`product:${product.slug}`);

  ApiResponse.success(res, null, 'Product deleted');
});

exports.deleteProductImage = catchAsync(async (req, res) => {
  const { id, imageId } = req.params;

  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found');

  const imageIndex = product.images.findIndex(img => img._id.toString() === imageId);
  if (imageIndex === -1) throw ApiError.notFound('Image not found');

  const image = product.images[imageIndex];
  if (image.publicId) await deleteImage(image.publicId);

  product.images.splice(imageIndex, 1);
  await product.save();

  await cache.del(`product:${product.slug}`);

  ApiResponse.success(res, { product }, 'Image deleted');
});

exports.getFeaturedProducts = catchAsync(async (req, res) => {
  const cached = await cache.get('products:featured');
  if (cached) return ApiResponse.success(res, { products: cached });

  const products = await Product.find({ isFeatured: true, isAvailable: true })
    .sort({ createdAt: -1 })
    .limit(12)
    .lean();

  await cache.set('products:featured', products, 600);
  ApiResponse.success(res, { products });
});

exports.getNewArrivals = catchAsync(async (req, res) => {
  const cached = await cache.get('products:new-arrivals');
  if (cached) return ApiResponse.success(res, { products: cached });

  const products = await Product.find({ isNewArrival: true, isAvailable: true })
    .sort({ createdAt: -1 })
    .limit(12)
    .lean();

  await cache.set('products:new-arrivals', products, 600);
  ApiResponse.success(res, { products });
});

exports.getBestSellers = catchAsync(async (req, res) => {
  const cached = await cache.get('products:bestsellers');
  if (cached) return ApiResponse.success(res, { products: cached });

  const products = await Product.find({ isBestSeller: true, isAvailable: true })
    .sort({ soldCount: -1 })
    .limit(12)
    .lean();

  await cache.set('products:bestsellers', products, 600);
  ApiResponse.success(res, { products });
});

exports.getRelatedProducts = catchAsync(async (req, res) => {
  const { slug } = req.params;

  const product = await Product.findOne({ slug }).lean();
  if (!product) throw ApiError.notFound('Product not found');

  const related = await Product.find({
    _id: { $ne: product._id },
    isAvailable: true,
    $or: [{ brand: product.brand }, { category: product.category }],
  })
    .limit(8)
    .lean();

  ApiResponse.success(res, { products: related });
});

exports.searchSuggestions = catchAsync(async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return ApiResponse.success(res, { suggestions: [] });

  const products = await Product.find({
    $text: { $search: q },
    isAvailable: true,
  })
    .select('title brand slug images')
    .limit(8)
    .lean();

  ApiResponse.success(res, { suggestions: products });
});
