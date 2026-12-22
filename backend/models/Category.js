import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 1000 },
    image: {
      type: String,
      trim: true,
      validate: { validator: (v) => !v || /^https:\/\//i.test(v), message: 'Image must be an https URL' },
    },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

categorySchema.pre('validate', function () {
  if (!this.slug && this.name) this.slug = slugify(this.name);
});

categorySchema.index({ status: 1, sortOrder: 1, name: 1 });

export default mongoose.model('Category', categorySchema);