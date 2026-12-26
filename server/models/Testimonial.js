import { Schema, model, statusField } from './shared.js';
export default model('Testimonial', new Schema({
  clientName: { type: String, required: true },
  company: String,
  designation: String,
  image: String,
  text: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5 },
  status: statusField(),
  order: { type: Number, default: 0 },
}, { timestamps: true }));
