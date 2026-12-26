import { Schema, model, slugField } from './shared.js';
export default model('Tag', new Schema({ name: { type: String, required: true }, slug: slugField }, { timestamps: true }));
