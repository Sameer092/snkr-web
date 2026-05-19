const mongoose = require('mongoose');
const slugify = require('slugify');

const variantSchema = new mongoose.Schema({
  size: { type: String, required: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  sku: { type: String },
}, { _id: true });

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String },
  alt: { type: String, default: '' },
  isPrimary: { type: Boolean, default: false },
}, { _id: true });

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Product title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  slug: { type: String, unique: true, lowercase: true },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
  },
  shortDescription: { type: String, maxlength: [300, 'Short description cannot exceed 300 characters'] },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    enum: ['Nike', 'Adidas', 'Jordan', 'New Balance', 'Puma', 'Reebok', 'Converse', 'Vans', 'Asics', 'Saucony', 'On Running', 'Salomon', 'Other'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Sneakers', 'Running', 'Basketball', 'Lifestyle', 'Training', 'Skateboarding', 'Soccer', 'Tennis', 'Kids', 'Limited Edition'],
  },
  gender: {
    type: String,
    enum: ['Men', 'Women', 'Unisex', 'Kids'],
    required: true,
  },
  images: [imageSchema],
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  salePrice: {
    type: Number,
    min: [0, 'Sale price cannot be negative'],
    validate: {
      validator: function (val) {
        return !val || val < this.price;
      },
      message: 'Sale price must be less than regular price',
    },
  },
  colorway: { type: String, trim: true },
  colors: [{ type: String }],
  variants: [variantSchema],
  totalStock: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isFlashSale: { type: Boolean, default: false },
  flashSaleEnds: { type: Date },
  tags: [{ type: String, lowercase: true, trim: true }],
  styleCode: { type: String, trim: true },
  releaseDate: { type: Date },
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  soldCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  weight: { type: Number },
  material: { type: String },
  careInstructions: { type: String },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

productSchema.index({ brand: 1, category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isNewArrival: 1 });
productSchema.index({ isBestSeller: 1 });
productSchema.index({ title: 'text', description: 'text', brand: 'text', tags: 'text' });
productSchema.index({ createdAt: -1 });
productSchema.index({ soldCount: -1 });

productSchema.virtual('effectivePrice').get(function () {
  return this.salePrice || this.price;
});

productSchema.virtual('discountPercent').get(function () {
  if (!this.salePrice) return 0;
  return Math.round(((this.price - this.salePrice) / this.price) * 100);
});

productSchema.pre('save', async function (next) {
  if (this.isModified('title') || this.isNew) {
    let slug = slugify(this.title, { lower: true, strict: true });
    const existing = await mongoose.model('Product').findOne({ slug, _id: { $ne: this._id } });
    if (existing) slug = `${slug}-${Date.now()}`;
    this.slug = slug;
  }

  if (this.isModified('variants')) {
    this.totalStock = this.variants.reduce((acc, v) => acc + (v.stock || 0), 0);
    this.isAvailable = this.totalStock > 0;
  }

  next();
});

module.exports = mongoose.model('Product', productSchema);
