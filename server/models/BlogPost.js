import { Schema, model, ObjectId, seoSchema, faqSchema, slugField, statusField } from './shared.js';
const schema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: slugField,
  excerpt: { type: String, required: true },
  content: String,
  image: String,
  imageAlt: String,
  authorName: { type: String, default: 'JustScale' },
  authorBio: String,
  category: { type: ObjectId, ref: 'BlogCategory' },
  tags: [{ type: ObjectId, ref: 'Tag' }],
  faqs: [faqSchema],
  seo: { type: seoSchema, default: {} },
  status: statusField(['scheduled']),
  publishedAt: Date,
  featured: { type: Boolean, default: false },
}, { timestamps: true });
schema.index({ status: 1, publishedAt: -1 });
export default model('BlogPost', schema);
