import { Schema, model } from './shared.js';
export default model('Redirect', new Schema({
  from: { type: String, required: true, unique: true, match: [/^\/(?!\/)[^\s?#]*$/, 'Must be a path such as /old-page'] },
  to: { type: String, required: true, match: [/^(\/(?!\/)|https?:\/\/)\S*$/, 'Must be a path or full URL'] },
}, { timestamps: true }));
