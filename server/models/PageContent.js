import { Schema, model, seoSchema } from './shared.js';
export default model('PageContent', new Schema({
  key: { type: String, required: true, unique: true },
  name: String,
  data: { type: Schema.Types.Mixed, default: {} },
  seo: { type: seoSchema, default: {} },
}, { timestamps: true, minimize: false }));
