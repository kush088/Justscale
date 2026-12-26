import { Schema, model, slugField } from './shared.js';
export default model('BlogCategory', new Schema({ name: { type: String, required: true }, slug: slugField, description: String, order: { type: Number, default: 0 } }, { timestamps: true }));
