const Banner = require('../models/Banner');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');
const { uploadImage, deleteImage } = require('../config/cloudinary');
const { cache } = require('../config/redis');

exports.getActiveBanners = catchAsync(async (req, res) => {
  const { position } = req.query;

  const cached = await cache.get(`banners:${position || 'all'}`);
  if (cached) return ApiResponse.success(res, { banners: cached });

  const filter = { isActive: true };
  if (position) filter.position = position;
  filter.$or = [{ endDate: null }, { endDate: { $gte: new Date() } }];
  filter.$or.push({ startDate: null }, { startDate: { $lte: new Date() } });

  const banners = await Banner.find(filter).sort({ order: 1 }).lean();

  await cache.set(`banners:${position || 'all'}`, banners, 600);

  ApiResponse.success(res, { banners });
});

exports.getAllBanners = catchAsync(async (req, res) => {
  const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
  ApiResponse.success(res, { banners });
});

exports.createBanner = catchAsync(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Banner image required');

  const b64 = Buffer.from(req.file.buffer).toString('base64');
  const dataURI = `data:${req.file.mimetype};base64,${b64}`;
  const result = await uploadImage(dataURI, 'sneakers/banners');

  const banner = await Banner.create({
    ...req.body,
    image: { url: result.secure_url, publicId: result.public_id },
  });

  await cache.delPattern('banners:*');

  ApiResponse.created(res, { banner }, 'Banner created');
});

exports.updateBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw ApiError.notFound('Banner not found');

  if (req.file) {
    if (banner.image?.publicId) await deleteImage(banner.image.publicId).catch(() => {});

    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;
    const result = await uploadImage(dataURI, 'sneakers/banners');
    req.body.image = { url: result.secure_url, publicId: result.public_id };
  }

  const updated = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await cache.delPattern('banners:*');

  ApiResponse.success(res, { banner: updated }, 'Banner updated');
});

exports.deleteBanner = catchAsync(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw ApiError.notFound('Banner not found');

  if (banner.image?.publicId) await deleteImage(banner.image.publicId).catch(() => {});
  await banner.deleteOne();

  await cache.delPattern('banners:*');

  ApiResponse.success(res, null, 'Banner deleted');
});
