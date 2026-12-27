// One-time SEO content update. Run "npm run seo:update -- --dry-run" first to see the changes.
// It fills only empty fields (or untouched starter text), so your own edits are kept.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { PageContent, Service, SEOSettings, WebsiteSettings } from '../models/index.js';
import { isLocalUrl, PRODUCTION_DOMAIN, phoneDigits } from '../services/site.js';
import { pageSeo, serviceSeo, draftServices } from './seoContent.js';

const dry = process.argv.includes('--dry-run');
const log = (msg) => console.log(`${dry ? '[dry run] ' : ''}${msg}`);

function fill(doc, values, untouched = {}) {
  const set = {};
  for (const [k, v] of Object.entries(values)) {
    const now = doc.seo?.[k];
    if (!now || now === untouched[k]) set[`seo.${k}`] = v;
  }
  return set;
}

await connectDB();
for (const [key, values] of Object.entries(pageSeo)) {
  const doc = await PageContent.findOne({ key }).lean();
  if (!doc) continue;
  const set = fill(doc, values);
  if (!Object.keys(set).length) continue;
  log(`page ${key}: ${Object.keys(set).join(', ')}`);
  if (!dry) await PageContent.updateOne({ _id: doc._id }, set);
}
for (const [slug, values] of Object.entries(serviceSeo)) {
  const doc = await Service.findOne({ slug }).lean();
  if (!doc) continue;
  // The starter seed copied the short description into the meta description.
  const set = fill(doc, values, { description: doc.shortDescription });
  if (!Object.keys(set).length) continue;
  log(`service ${slug}: ${Object.keys(set).join(', ')}`);
  if (!dry) await Service.updateOne({ _id: doc._id }, set);
}
let order = await Service.countDocuments();
for (const s of draftServices) {
  if (await Service.exists({ slug: s.slug })) continue;
  log(`new DRAFT service: ${s.slug}`);
  if (!dry) await Service.create({ ...s, order: order++, status: 'draft' });
}

const seo = await SEOSettings.findOne({ key: 'main' }).lean();
const settings = {};
if (!seo?.canonicalDomain || isLocalUrl(seo.canonicalDomain)) settings.canonicalDomain = PRODUCTION_DOMAIN;
if (!seo?.areaServed) settings.areaServed = 'Gujarat, India';
if (seo?.defaultTitle === 'JustScale | SEO, AEO & GEO for Growing Businesses') settings.defaultTitle = pageSeo.home.title;
if (Object.keys(settings).length) {
  log(`SEO settings: ${JSON.stringify(settings)}`);
  if (!dry) await SEOSettings.updateOne({ key: 'main' }, settings, { upsert: true });
}
const web = await WebsiteSettings.findOne({ key: 'main' }).lean();
const phones = {};
for (const k of ['phone', 'whatsapp']) {
  if (web?.[k] && /^0?[6-9]\d{9}$/.test(web[k].replace(/[\s-]/g, ''))) phones[k] = `+${phoneDigits(web[k])}`;
}
if (Object.keys(phones).length) {
  log(`contact numbers: ${JSON.stringify(phones)}`);
  if (!dry) await WebsiteSettings.updateOne({ key: 'main' }, phones);
}
log('Done.');
await mongoose.disconnect();
