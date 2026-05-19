const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    minlength: [3, 'Coupon code must be at least 3 characters'],
    maxlength: [20, 'Coupon code cannot exceed 20 characters'],
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed', 'free_shipping'],
    required: true,
  },
  discount: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: [0, 'Discount cannot be negative'],
  },
  maxDiscount: { type: Number },
  minOrderAmount: { type: Number, default: 0 },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  usageLimit: { type: Number, default: null },
  usageCount: { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 1 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  applicableCategories: [{ type: String }],
  isActive: { type: Boolean, default: true },
  description: { type: String },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

couponSchema.index({ expiryDate: 1 });
couponSchema.index({ isActive: 1 });

couponSchema.virtual('isExpired').get(function () {
  return this.expiryDate < new Date();
});

couponSchema.virtual('isUsageLimitReached').get(function () {
  return this.usageLimit && this.usageCount >= this.usageLimit;
});

couponSchema.methods.isValidForUser = function (userId) {
  if (!this.isActive) return false;
  if (this.isExpired) return false;
  if (this.isUsageLimitReached) return false;
  const userUsageCount = this.usedBy.filter(id => id.equals(userId)).length;
  return userUsageCount < (this.perUserLimit || 1);
};

couponSchema.methods.calculateDiscount = function (orderAmount) {
  if (orderAmount < this.minOrderAmount) return 0;

  let discountAmount = 0;

  if (this.type === 'percentage') {
    discountAmount = (orderAmount * this.discount) / 100;
    if (this.maxDiscount) discountAmount = Math.min(discountAmount, this.maxDiscount);
  } else if (this.type === 'fixed') {
    discountAmount = Math.min(this.discount, orderAmount);
  }

  return Math.round(discountAmount * 100) / 100;
};

module.exports = mongoose.model('Coupon', couponSchema);
