import { Schema } from './shared.js';
export const LEAD_STATUSES = ['New', 'Contacted', 'Follow-up', 'Proposal Sent', 'Converted', 'Closed'];
export const leadSchema = () => {
  const s = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    website: String,
    business: String,
    service: String,
    message: String,
    status: { type: String, enum: LEAD_STATUSES, default: 'New' },
    notes: String,
    read: { type: Boolean, default: false },
  }, { timestamps: true });
  s.index({ status: 1, createdAt: -1 });
  s.index({ read: 1 });
  return s;
};
