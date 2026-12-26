import { Schema, model } from './shared.js';
export default model('Media', new Schema({
  url: { type: String, required: true },
  publicId: String,
  provider: { type: String, enum: ['local', 'cloudinary'] },
  originalName: String,
  alt: { type: String, default: '' },
  width: Number, height: Number, bytes: Number,
}, { timestamps: true }));
