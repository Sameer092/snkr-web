const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');
const { uploadImage, deleteImage } = require('../config/cloudinary');

exports.getWishlist = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'title slug images price salePrice brand category ratings isAvailable');
  ApiResponse.success(res, { wishlist: user.wishlist });
});

exports.toggleWishlist = catchAsync(async (req, res) => {
  const { productId } = req.params;
  const user = await User.findById(req.user._id);

  const index = user.wishlist.indexOf(productId);
  let message;

  if (index > -1) {
    user.wishlist.splice(index, 1);
    message = 'Removed from wishlist';
  } else {
    user.wishlist.push(productId);
    message = 'Added to wishlist';
  }

  await user.save();

  ApiResponse.success(res, { wishlist: user.wishlist, added: index === -1 }, message);
});

exports.getAddresses = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).select('addresses');
  ApiResponse.success(res, { addresses: user.addresses });
});

exports.addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (req.body.isDefault) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }

  if (user.addresses.length === 0) req.body.isDefault = true;

  user.addresses.push(req.body);
  await user.save();

  ApiResponse.success(res, { addresses: user.addresses }, 'Address added');
});

exports.updateAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) throw ApiError.notFound('Address not found');

  if (req.body.isDefault) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }

  Object.assign(address, req.body);
  await user.save();

  ApiResponse.success(res, { addresses: user.addresses }, 'Address updated');
});

exports.deleteAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) throw ApiError.notFound('Address not found');

  address.deleteOne();
  await user.save();

  ApiResponse.success(res, { addresses: user.addresses }, 'Address deleted');
});

exports.uploadAvatar = catchAsync(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image provided');

  const user = await User.findById(req.user._id);

  if (user.avatar?.publicId) {
    await deleteImage(user.avatar.publicId).catch(() => {});
  }

  const b64 = Buffer.from(req.file.buffer).toString('base64');
  const dataURI = `data:${req.file.mimetype};base64,${b64}`;
  const result = await uploadImage(dataURI, 'sneakers/avatars');

  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save();

  ApiResponse.success(res, { avatar: user.avatar }, 'Avatar updated');
});

// Admin
exports.getAllUsers = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, role, search, isActive } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .select('-password -refreshTokens')
      .lean(),
    User.countDocuments(filter),
  ]);

  ApiResponse.paginated(res, users, {
    currentPage: pageNum,
    totalPages: Math.ceil(total / limitNum),
    totalUsers: total,
  });
});

exports.updateUserStatus = catchAsync(async (req, res) => {
  const { isActive, role } = req.body;
  const { id } = req.params;

  if (id === req.user._id.toString()) throw ApiError.forbidden('Cannot modify your own account status');

  const user = await User.findByIdAndUpdate(
    id,
    { ...(isActive !== undefined && { isActive }), ...(role && { role }) },
    { new: true }
  ).select('-password -refreshTokens');

  if (!user) throw ApiError.notFound('User not found');

  ApiResponse.success(res, { user }, 'User updated');
});
