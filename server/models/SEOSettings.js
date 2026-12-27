import { Schema, model } from './shared.js';
export default model('SEOSettings', new Schema({
  key: { type: String, default: 'main', unique: true },
  websiteName: String, defaultTitle: String, titleTemplate: { type: String, default: '%s | JustScale' },
  defaultDescription: String, defaultImage: String, canonicalDomain: String,
  googleVerification: String, bingVerification: String, ga4Id: String, gtmId: String,
  orgName: String, orgLogo: String, orgDescription: String, orgEmail: String, orgPhone: String, orgAddress: String,
  socialProfiles: [String],
  areaServed: { type: String, default: 'Gujarat, India' },
  googleHtmlFile: String,
  indexSite: { type: Boolean, default: true },
  language: { type: String, default: 'en' },
}, { timestamps: true }));
