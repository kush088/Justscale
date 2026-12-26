import { Schema, model, slugField } from './shared.js';
export default model('ProjectCategory', new Schema({ name: { type: String, required: true }, slug: slugField }, { timestamps: true }));
