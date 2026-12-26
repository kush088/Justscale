import { Schema, model } from './shared.js';
export default model('Navigation', new Schema({
  key: { type: String, default: 'main', unique: true },
  items: [{ _id: false, label: String, url: String, enabled: { type: Boolean, default: true } }],
  ctaLabel: String, ctaUrl: String,
}, { timestamps: true }));
