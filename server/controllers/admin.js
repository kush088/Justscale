import { Media, Service, Project, BlogPost, Testimonial, PageContent, WebsiteSettings, SEOSettings, Navigation, ContactInquiry, AuditRequest, ActivityLog } from '../models/index.js';
import { HttpError, wrap, str, escapeRegex, cleanHtml, logActivity } from '../utils/helpers.js';
import { saveImage, removeImage, cloudinaryConfigured } from '../services/media.js';
import { getAnalytics } from '../services/google.js';
import { mailConfigured } from '../services/mail.js';
import { env } from '../config/env.js';
import { isLocalUrl } from '../services/site.js';
import { siteHealth, linkTargets } from '../services/seoHealth.js';

/* Media */
export const listMedia = wrap(async (req, res) => {
  const page = Math.max(1, parseInt(str(req.query.page), 10) || 1);
  const q = str(req.query.q).trim();
  const filter = q ? { $or: [{ originalName: new RegExp(escapeRegex(q), 'i') }, { alt: new RegExp(escapeRegex(q), 'i') }] } : {};
  const [items, total] = await Promise.all([Media.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 24).limit(24).lean(), Media.countDocuments(filter)]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / 24)), provider: cloudinaryConfigured() ? 'cloudinary' : 'local' });
});
export const uploadMedia = wrap(async (req, res) => {
  if (!req.files?.length) throw new HttpError(400, 'Choose at least one image');
  const items = [];
  for (const file of req.files) items.push(await Media.create(await saveImage(file)));
  logActivity(req, 'uploaded', 'media', `${items.length} file(s)`);
  res.status(201).json({ items });
});
export const updateMedia = wrap(async (req, res) => {
  const item = await Media.findByIdAndUpdate(req.params.id, { alt: str(req.body.alt).slice(0, 250) }, { returnDocument: 'after' });
  if (!item) throw new HttpError(404, 'Not found');
  res.json({ item });
});
async function isUsed(url) {
  const sets = await Promise.all([Service, Project, BlogPost, Testimonial, PageContent, WebsiteSettings, SEOSettings].map((M) => M.find().lean()));
  return sets.some((docs) => JSON.stringify(docs).includes(url));
}
export const deleteMedia = wrap(async (req, res) => {
  const item = await Media.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Not found');
  if (await isUsed(item.url)) throw new HttpError(409, 'This image is in use. Remove it from the content first.');
  await removeImage(item);
  await item.deleteOne();
  logActivity(req, 'deleted', 'media', item.originalName);
  res.json({ message: 'Deleted' });
});

/* Settings, SEO, navigation, page content */
const singles = { settings: WebsiteSettings, seo: SEOSettings, navigation: Navigation };
const strip = (body) => { const d = { ...body }; ['_id', 'key', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete d[k]); return d; };

export const getSingle = (name) => wrap(async (_req, res) => res.json({ item: await singles[name].findOneAndUpdate({ key: 'main' }, {}, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }).lean() }));
export const saveSingle = (name) => wrap(async (req, res) => {
  const data = strip(req.body);
  if (data.ga4Id && !/^G-[A-Z0-9]{4,20}$/.test(data.ga4Id)) throw new HttpError(400, 'GA4 ID should look like G-XXXXXXXXXX');
  if (data.gtmId && !/^GTM-[A-Z0-9]{4,12}$/.test(data.gtmId)) throw new HttpError(400, 'GTM ID should look like GTM-XXXXXXX');
  if (data.canonicalDomain && !/^https?:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(data.canonicalDomain)) throw new HttpError(400, 'Canonical domain should look like https://justscale.in');
  if (env.prod && data.canonicalDomain && isLocalUrl(data.canonicalDomain)) throw new HttpError(400, 'Canonical domain cannot be a local address. Use https://justscale.in');
  if (data.googleHtmlFile && !/^google[a-z0-9]+\.html$/.test(data.googleHtmlFile)) throw new HttpError(400, 'Verification file name should look like google1234abcd.html');
  const item = await singles[name].findOneAndUpdate({ key: 'main' }, data, { upsert: true, returnDocument: 'after', runValidators: true });
  logActivity(req, 'updated', 'settings', name);
  res.json({ item });
});

export const listPages = wrap(async (_req, res) => res.json({ items: await PageContent.find().sort('createdAt').lean() }));
export const getPage = wrap(async (req, res) => {
  const item = await PageContent.findOne({ key: str(req.params.key) }).lean();
  if (!item) throw new HttpError(404, 'Page not found');
  res.json({ item });
});
export const savePage = wrap(async (req, res) => {
  const patch = {};
  if (req.body.data && typeof req.body.data === 'object') {
    const data = { ...req.body.data };
    for (const k of ['content', 'intro', 'approach']) if (typeof data[k] === 'string') data[k] = cleanHtml(data[k]);
    patch.data = data;
  }
  if (req.body.seo) patch.seo = req.body.seo;
  const item = await PageContent.findOneAndUpdate({ key: str(req.params.key) }, patch, { returnDocument: 'after', runValidators: true });
  if (!item) throw new HttpError(404, 'Page not found');
  logActivity(req, 'updated', 'page', item.name);
  res.json({ item });
});

/* Duplicate metadata check used by the SEO analyzer */
export const duplicateMeta = wrap(async (req, res) => {
  const title = str(req.query.title).trim();
  const description = str(req.query.description).trim();
  const id = str(req.query.id);
  const found = { title: [], description: [] };
  for (const [M, label] of [[Service, 'title'], [Project, 'title'], [BlogPost, 'title'], [PageContent, 'name']]) {
    for (const [field, value] of [['title', title], ['description', description]]) {
      if (!value) continue;
      const hits = await M.find({ [`seo.${field}`]: value }).select(label).lean();
      found[field].push(...hits.filter((h) => String(h._id) !== id).map((h) => h[label]));
    }
  }
  res.json(found);
});

export const seoHealth = wrap(async (_req, res) => res.json(await siteHealth()));
export const seoLinks = wrap(async (_req, res) => res.json({ items: await linkTargets() }));

/* Dashboard */
export const stats = wrap(async (req, res) => {
  const boss = req.admin.role === 'superadmin'; // only super admins see who the leads are
  const since = new Date(); since.setMonth(since.getMonth() - 5, 1); since.setHours(0, 0, 0, 0);
  const monthly = (M) => M.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, n: { $sum: 1 } } }]);
  const byStatus = (M) => M.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]);
  const [services, projects, published, drafts, inquiries, audits, unreadC, unreadA, activity, mC, mA, sC, sA, recentC, recentA] = await Promise.all([
    Service.countDocuments(), Project.countDocuments(),
    BlogPost.countDocuments({ status: { $in: ['published', 'scheduled'] }, publishedAt: { $lte: new Date() } }),
    BlogPost.countDocuments({ status: 'draft' }),
    ContactInquiry.countDocuments(), AuditRequest.countDocuments(),
    ContactInquiry.countDocuments({ read: false }), AuditRequest.countDocuments({ read: false }),
    ActivityLog.find(boss ? {} : { entity: { $nin: ['lead', 'admin user'] } }).sort({ createdAt: -1 }).limit(8).lean(),
    monthly(ContactInquiry), monthly(AuditRequest), byStatus(ContactInquiry), byStatus(AuditRequest),
    ContactInquiry.find({ read: false }).sort({ createdAt: -1 }).limit(5).select('name createdAt').lean(),
    AuditRequest.find({ read: false }).sort({ createdAt: -1 }).limit(5).select('name createdAt').lean(),
  ]);
  const leadsByMonth = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(since.getFullYear(), since.getMonth() + i, 1));
    const key = d.toISOString().slice(0, 7);
    return { month: d.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), inquiries: mC.find((x) => x._id === key)?.n || 0, audits: mA.find((x) => x._id === key)?.n || 0 };
  });
  const statusMap = {};
  [...sC, ...sA].forEach((s) => { statusMap[s._id] = (statusMap[s._id] || 0) + s.n; });
  res.json({
    services, projects, published, drafts, inquiries, audits, unread: unreadC + unreadA, unreadContact: unreadC, unreadAudit: unreadA,
    activity, leadsByMonth, leadsByStatus: Object.entries(statusMap).map(([status, count]) => ({ status, count })),
    notifications: !boss ? [] : [...recentC.map((x) => ({ ...x, type: 'contact' })), ...recentA.map((x) => ({ ...x, type: 'audit' }))].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6),
  });
});

export const search = wrap(async (req, res) => {
  const q = str(req.query.q).trim();
  if (q.length < 2) return res.json({ items: [] });
  const rx = new RegExp(escapeRegex(q), 'i');
  const run = async (M, field, to, type) => (await M.find({ [field]: rx }).limit(4).select(field).lean()).map((d) => ({ label: d[field], type, to: typeof to === 'function' ? to(d) : to }));
  res.json({ items: (await Promise.all([
    run(Service, 'title', (d) => `/admin/services/${d._id}`, 'Service'),
    run(Project, 'title', (d) => `/admin/projects/${d._id}`, 'Project'),
    run(BlogPost, 'title', (d) => `/admin/blog/${d._id}`, 'Blog post'),
    ...(req.admin.role === 'superadmin' ? [
      run(ContactInquiry, 'name', (d) => `/admin/inquiries?open=${d._id}`, 'Inquiry'),
      run(AuditRequest, 'name', (d) => `/admin/audits?open=${d._id}`, 'Audit request'),
    ] : []),
  ])).flat() });
});

export const analytics = wrap(async (_req, res) => res.json(await getAnalytics()));
export const integrations = (_req, res) => res.json({ smtp: mailConfigured(), cloudinary: cloudinaryConfigured() });
