import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const { Schema } = mongoose;

const httpsUrl = { validator: (v) => !v || /^https:\/\//i.test(v), message: 'Must be an https URL' };

// Learning videos are PRIVATE. The field is excluded from every query by default (select: false)
// and is only ever read by the protected learning endpoints built in Stage 10.
const videoSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 1000 },
  source: { type: String, required: true, trim: true }, // storage id / path, never a public URL
  order: { type: Number, default: 0 },
});

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    categoryIds: [{ type: Schema.Types.ObjectId, ref: 'Category' }], // a product can be in several categories
    shortDescription: { type: String, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 10000 },
    features: [{ type: String, trim: true, maxlength: 300 }],
    attributes: [{ _id: false, name: { type: String, trim: true }, value: { type: String, trim: true } }],
    sku: { type: String, trim: true, unique: true, sparse: true, set: (v) => v || undefined },
    brand: { type: String, trim: true, maxlength: 80 },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
    pieceCount: { type: Number, min: 0, default: 0 },
    images: [{ type: String, trim: true, validate: httpsUrl }],

    originalPrice: { type: Number, min: 0 }, // optional MRP
    sellingPrice: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 }, // optional sale price
    effectivePrice: { type: Number, min: 0, index: true }, // computed: price actually charged
    discountPercent: { type: Number, min: 0, max: 100, default: 0 }, // computed

    previewVideo: { type: String, trim: true, validate: httpsUrl },
    learningVideos: { type: [videoSchema], select: false },
    videoCount: { type: Number, default: 0 }, // computed

    stockQuantity: { type: Number, min: 0, default: 0 },
    deliveryType: { type: String, enum: ['physical', 'digital', 'combined'], default: 'physical' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    featured: { type: Boolean, default: false },

    salesCount: { type: Number, min: 0, default: 0 },
    ratingAverage: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

// Prices are always computed here on the server, never taken from the browser.
productSchema.pre('validate', function () {
  if (!this.slug && this.name) this.slug = slugify(this.name);

  const sale = this.discountPrice > 0 ? this.discountPrice : null;
  this.effectivePrice = sale ?? this.sellingPrice;
  const mrp = this.originalPrice > 0 ? this.originalPrice : sale ? this.sellingPrice : 0;
  this.discountPercent = mrp > this.effectivePrice ? Math.round(((mrp - this.effectivePrice) / mrp) * 100) : 0;

  // Only recount when the videos were actually loaded and changed.
  if (this.isNew || this.isModified('learningVideos')) this.videoCount = this.learningVideos?.length || 0;
});

productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ categoryIds: 1, status: 1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ featured: 1, status: 1 });

export default mongoose.model('Product', productSchema);