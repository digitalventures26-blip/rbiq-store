import mongoose from 'mongoose';

const { Schema } = mongoose;

// Editable static pages: about-us, faq, terms-and-conditions, privacy-policy, refund-policy, shipping-policy…
const pageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, default: '', maxlength: 50000 }, // plain text / Markdown, never raw HTML
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Page', pageSchema);