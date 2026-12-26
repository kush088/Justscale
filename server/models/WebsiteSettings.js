import { Schema, model } from './shared.js';
export default model('WebsiteSettings', new Schema({
  key: { type: String, default: 'main', unique: true },
  siteName: String, tagline: String, logo: String, favicon: String,
  email: String, phone: String, whatsapp: String, address: String, businessHours: String,
  social: { instagram: String, linkedin: String, x: String, facebook: String, youtube: String },
  footerAbout: String, copyright: String,
  footerLinks: [{ _id: false, label: String, url: String }],
}, { timestamps: true, minimize: false }));
