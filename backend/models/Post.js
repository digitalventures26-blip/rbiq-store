import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const { Schema } = mongoose;

// Blog posts. "content" is stored as plain text / Markdown, never raw HTML, so it can't carry scripts.
const postSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, trim: true, maxlength: 400 },
    content: { type: String, required: true, maxlength: 50000 },
    coverImage: { type: String, trim: true, validate: { validator: (v) => !v || /^https:\/\//i.test(v), message: 'Must be an https URL' } },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: Date,
    authorId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

postSchema.pre('validate', function () {
  if (!this.slug && this.title) this.slug = slugify(this.title);
  if (this.status === 'published' && !this.publishedAt) this.publishedAt = new Date();
});

postSchema.index({ status: 1, publishedAt: -1 });

export default mongoose.model('Post', postSchema);