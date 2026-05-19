const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, trim: true },
  image: {
    url: { type: String, required: true },
    publicId: { type: String },
    mobileUrl: { type: String },
  },
  cta: {
    text: { type: String, default: 'Shop Now' },
    link: { type: String, required: true },
  },
  position: {
    type: String,
    enum: ['hero', 'banner', 'sidebar', 'popup', 'category'],
    default: 'hero',
  },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  startDate: { type: Date },
  endDate: { type: Date },
  backgroundColor: { type: String, default: '#000000' },
  textColor: { type: String, default: '#ffffff' },
}, {
  timestamps: true,
});

bannerSchema.index({ position: 1, isActive: 1, order: 1 });

module.exports = mongoose.model('Banner', bannerSchema);
