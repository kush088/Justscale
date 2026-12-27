import { ContactInquiry, AuditRequest, LEAD_STATUSES } from '../models/index.js';
import { env } from '../config/env.js';
import { siteOrigin } from '../services/site.js';
import { HttpError, wrap, str, escapeRegex, logActivity } from '../utils/helpers.js';
import { contactSchema, auditSchema } from '../validators/index.js';
import { sendMail } from '../services/mail.js';

const TYPES = { contact: { Model: ContactInquiry, schema: contactSchema, label: 'Contact inquiry' }, audit: { Model: AuditRequest, schema: auditSchema, label: 'SEO audit request' } };

export const submit = (type) => wrap(async (req, res) => {
  const { Model, schema, label } = TYPES[type];
  if (req.body?.company_url_hp) return res.status(201).json({ message: 'Thank you.' }); // bot
  const data = schema.parse(req.body);
  delete data.company_url_hp;
  await Model.create(data);
  // The lead is already saved, so an email problem must not fail the request.
  sendMail({
    to: env.adminEmail, replyTo: data.email, subject: `New ${label} from ${data.name}`,
    text: `${Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nManage: ${siteOrigin()}/admin/dashboard`,
  }).catch((e) => console.error('Notification email failed:', e.message));
  res.status(201).json({ message: type === 'audit' ? 'Thank you! Your audit request has been received. We will be in touch soon.' : 'Thank you! Your message has been sent.' });
});

function buildFilter(query) {
  const filter = {};
  const q = str(query.q).trim();
  if (q) filter.$or = ['name', 'email', 'phone', 'website', 'business'].map((f) => ({ [f]: new RegExp(escapeRegex(q), 'i') }));
  if (LEAD_STATUSES.includes(str(query.status))) filter.status = str(query.status);
  return filter;
}

export const list = (type) => wrap(async (req, res) => {
  const { Model } = TYPES[type];
  const page = Math.max(1, parseInt(str(req.query.page), 10) || 1);
  const filter = buildFilter(req.query);
  const [items, total] = await Promise.all([Model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 10).limit(10).lean(), Model.countDocuments(filter)]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / 10)) });
});

export const get = (type) => wrap(async (req, res) => {
  const item = await TYPES[type].Model.findByIdAndUpdate(req.params.id, { read: true }, { returnDocument: 'after' }).lean();
  if (!item) throw new HttpError(404, 'Lead not found');
  res.json({ item });
});

export const update = (type) => wrap(async (req, res) => {
  const patch = {};
  if (req.body.status !== undefined) patch.status = req.body.status;
  if (req.body.notes !== undefined) patch.notes = str(req.body.notes).slice(0, 5000);
  if (req.body.read !== undefined) patch.read = Boolean(req.body.read);
  const item = await TYPES[type].Model.findByIdAndUpdate(req.params.id, patch, { returnDocument: 'after', runValidators: true }).lean();
  if (!item) throw new HttpError(404, 'Lead not found');
  logActivity(req, 'updated', 'lead', item.name);
  res.json({ item });
});

export const remove = (type) => wrap(async (req, res) => {
  const item = await TYPES[type].Model.findByIdAndDelete(req.params.id);
  if (!item) throw new HttpError(404, 'Lead not found');
  logActivity(req, 'deleted', 'lead', item.name);
  res.json({ message: 'Lead deleted' });
});

const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export const exportCsv = (type) => wrap(async (req, res) => {
  const items = await TYPES[type].Model.find(buildFilter(req.query)).sort({ createdAt: -1 }).lean();
  const cols = ['name', 'email', 'phone', 'website', 'business', 'service', 'message', 'createdAt', 'status', 'notes'];
  const rows = items.map((i) => cols.map((c) => cell(c === 'createdAt' ? i.createdAt.toISOString() : i[c])).join(','));
  res.type('text/csv').attachment(`${type}-leads.csv`).send(`\uFEFF${[cols.join(','), ...rows].join('\r\n')}`);
});
