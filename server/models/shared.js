import mongoose from 'mongoose';
export const { Schema, model } = mongoose;
export const ObjectId = Schema.Types.ObjectId;

export const seoSchema = new Schema({
  title: String, description: String, focusKeyword: String, keywords: String, canonical: String,
  ogTitle: String, ogDescription: String, ogImage: String,
  twitterCard: { type: String, enum: ['summary', 'summary_large_image'], default: 'summary_large_image' },
  twitterTitle: String, twitterDescription: String, twitterImage: String,
  noindex: { type: Boolean, default: false },
  nofollow: { type: Boolean, default: false },
  imageAlt: String,
  breadcrumbTitle: String,
  schemaEnabled: { type: Boolean, default: true },
}, { _id: false });

export const faqSchema = new Schema({ question: String, answer: String }, { _id: false });
export const stepSchema = new Schema({ title: String, description: String }, { _id: false });
export const metricSchema = new Schema({ label: String, value: String }, { _id: false });

export const slugField = {
  type: String, required: true, unique: true, lowercase: true, trim: true,
  match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers and hyphens'],
};
export const statusField = (extra = []) => ({
  type: String, enum: ['draft', 'published', 'unpublished', ...extra], default: 'draft', index: true,
});
