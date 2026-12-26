import { Schema, model, seoSchema, faqSchema, stepSchema, slugField, statusField } from './shared.js';
const schema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: slugField,
  shortDescription: { type: String, required: true },
  description: String,
  image: String,
  icon: { type: String, default: 'Search' },
  benefits: [String],
  deliverables: [String],
  process: [stepSchema],
  faqs: [faqSchema],
  seo: { type: seoSchema, default: {} },
  status: statusField(),
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { timestamps: true });
schema.index({ status: 1, order: 1 });
export default model('Service', schema);
