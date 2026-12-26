import { Schema, model, ObjectId, seoSchema, metricSchema, slugField, statusField } from './shared.js';
const schema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: slugField,
  clientName: String,
  industry: String,
  serviceCategory: String,
  category: { type: ObjectId, ref: 'ProjectCategory' },
  image: String,
  gallery: [String],
  shortDescription: { type: String, required: true },
  description: String,
  challenge: String,
  strategy: String,
  workCompleted: [String],
  tools: [String],
  duration: String,
  beforeMetrics: [metricSchema],
  afterMetrics: [metricSchema],
  results: String,
  outcome: String,
  testimonial: { type: ObjectId, ref: 'Testimonial' },
  seo: { type: seoSchema, default: {} },
  status: statusField(),
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { timestamps: true });
schema.index({ status: 1, order: 1 });
export default model('Project', schema);
