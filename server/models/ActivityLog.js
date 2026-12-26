import { Schema, model, ObjectId } from './shared.js';
const s = new Schema({ admin: { type: ObjectId, ref: 'Admin' }, adminName: String, action: String, entity: String, label: String }, { timestamps: true });
s.index({ createdAt: -1 });
export default model('ActivityLog', s);
