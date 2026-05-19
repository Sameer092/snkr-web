const crypto = require('crypto');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const catchAsync = require('../utils/catchAsync');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken, setTokenCookies, clearTokenCookies } = require('../services/tokenService');
const { sendEmail, emailTemplates } = require('../utils/email');

const sendTokens = (user, res, statusCode = 200, message = 'Success') => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  setTokenCookies(res, accessToken, refreshToken);

  const userData = user.toObject();
  delete userData.password;
  delete userData.refreshTokens;

  return ApiResponse.success(res, { user: userData, accessToken }, message, statusCode);
};

exports.register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw ApiError.conflict('Email already registered');

  const user = await User.create({ name, email, password });

  // Fire-and-forget welcome email — don't block registration if email fails/hangs
  const template = emailTemplates.welcome(name);
  sendEmail({ to: email, ...template }).catch(() => {
    // silent — email is non-critical for registration
  });

  sendTokens(user, res, 201, 'Account created successfully');
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshTokens +loginAttempts +lockUntil');

  if (!user || !user.password) throw ApiError.unauthorized('Invalid email or password');

  if (user.isLocked) {
    throw ApiError.unauthorized('Account temporarily locked due to too many failed attempts. Try again in 2 hours.');
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    await user.incLoginAttempts();
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) throw ApiError.unauthorized('Account has been deactivated');

  // Reset login attempts on success
  await User.findByIdAndUpdate(user._id, {
    $set: { loginAttempts: 0, lastLogin: new Date() },
    $unset: { lockUntil: 1 },
  });

  const refreshToken = generateRefreshToken(user._id);

  await User.findByIdAndUpdate(user._id, {
    $push: {
      refreshTokens: {
        $each: [refreshToken],
        $slice: -5, // keep only last 5 refresh tokens
      },
    },
  });

  sendTokens(user, res, 200, 'Login successful');
});

exports.logout = catchAsync(async (req, res) => {
  const { refreshToken } = req.cookies;

  if (refreshToken && req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { refreshTokens: refreshToken },
    });
  }

  clearTokenCookies(res);
  ApiResponse.success(res, null, 'Logged out successfully');
});

exports.refreshToken = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) throw ApiError.unauthorized('Refresh token required');

  const decoded = verifyRefreshToken(token);

  const user = await User.findById(decoded.id).select('+refreshTokens');

  if (!user || !user.refreshTokens.includes(token)) {
    clearTokenCookies(res);
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const newAccessToken = generateAccessToken(user._id);
  const newRefreshToken = generateRefreshToken(user._id);

  // Rotate refresh token
  await User.findByIdAndUpdate(user._id, {
    $pull: { refreshTokens: token },
    $push: { refreshTokens: { $each: [newRefreshToken], $slice: -5 } },
  });

  setTokenCookies(res, newAccessToken, newRefreshToken);

  ApiResponse.success(res, { accessToken: newAccessToken }, 'Token refreshed');
});

exports.forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    // Security: same response whether user exists or not
    return ApiResponse.success(res, null, 'If an account exists with this email, a password reset link has been sent.');
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  try {
    const template = emailTemplates.resetPassword(user.name, resetUrl);
    await sendEmail({ to: email, ...template });
    ApiResponse.success(res, null, 'Password reset email sent');
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw ApiError.internal('Failed to send email. Please try again.');
  }
});

exports.resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Invalid or expired reset token');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.loginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  clearTokenCookies(res);
  ApiResponse.success(res, null, 'Password reset successful. Please login with your new password.');
});

exports.getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'title slug images price salePrice brand');
  ApiResponse.success(res, { user });
});

exports.updateProfile = catchAsync(async (req, res) => {
  const { name, phone } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true }
  );

  ApiResponse.success(res, { user }, 'Profile updated');
});

exports.changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) throw ApiError.badRequest('Current password is incorrect');

  user.password = newPassword;
  await user.save();

  clearTokenCookies(res);
  ApiResponse.success(res, null, 'Password changed successfully. Please login again.');
});
