import { Router } from 'express';
import { Service, Project, ProjectCategory, BlogPost, BlogCategory, Tag, Testimonial, Redirect } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError, wrap, str, escapeRegex, cleanHtml, logActivity } from '../utils/helpers.js';

export const publicFilter = (kind) => (kind === 'blog'
  ? { status: { $in: ['published', 'scheduled'] }, publishedAt: { $lte: new Date() } }
  : { status: 'published' });

export const RESOURCES = {
  services: { Model: Service, label: 'service', search: ['title', 'slug'], sort: { order: 1, createdAt: 1 }, path: '/services/', public: true },
  projects: { Model: Project, label: 'project', search: ['title', 'industry', 'slug'], sort: { order: 1, createdAt: -1 }, path: '/projects/', public: true, populate: 'category testimonial' },
  blog: { Model: BlogPost, label: 'blog post', search: ['title', 'slug'], sort: { createdAt: -1 }, path: '/blog/', public: true, populate: 'category tags' },
  categories: { Model: BlogCategory, label: 'category', search: ['name'], sort: { order: 1, name: 1 }, taxonomy: true },
  'project-categories': { Model: ProjectCategory, label: 'project category', search: ['name'], sort: { name: 1 }, taxonomy: true },
  tags: { Model: Tag, label: 'tag', search: ['name'], sort: { name: 1 }, taxonomy: true },
  testimonials: { Model: Testimonial, label: 'testimonial', search: ['clientName', 'company'], sort: { order: 1, createdAt: -1 }, public: true },
  redirects: { Model: Redirect, label: 'redirect', search: ['from', 'to'], sort: { createdAt: -1 } },
};

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);

const PROTECTED = ['_id', 'createdAt', 'updatedAt', '__v'];
const HTML_FIELDS = ['content', 'description', 'challenge', 'strategy', 'results', 'outcome'];

function prepare(name, body, existing) {
  const data = { ...body };
  PROTECTED.forEach((k) => delete data[k]);
  Object.keys(data).forEach((k) => k.startsWith('$') && delete data[k]);
  for (const k of HTML_FIELDS) if (typeof data[k] === 'string' && name !== 'categories') data[k] = cleanHtml(data[k]);
  for (const k of ['category', 'testimonial']) if (data[k] === '') data[k] = null;
  if (name !== 'redirects' && name !== 'testimonials' && (data.slug !== undefined || !existing)) {
    data.slug = slugify(data.slug || data.title || data.name);
  }
  if (name === 'blog') {
    const status = data.status ?? existing?.status;
    let at = data.publishedAt === '' ? null : data.publishedAt ?? existing?.publishedAt;
    if (status === 'published' && (!at || new Date(at) > new Date())) at = new Date();
    if (status === 'scheduled' && !(at && new Date(at) > new Date())) throw new HttpError(400, 'Choose a future publication date to schedule this post');
    data.publishedAt = at;
  }
  return data;
}

async function addRedirect(from, to) {
  if (from === to) return;
  await Redirect.deleteOne({ from: to });
  await Redirect.updateMany({ to: from }, { to });
  await Redirect.findOneAndUpdate({ from }, { from, to }, { upsert: true, runValidators: true });
}

export function contentRouter() {
  const router = Router();

  for (const [name, cfg] of Object.entries(RESOURCES)) {
    const { Model } = cfg;
    const base = `/${name}`;

    // Public reads return published content only.
    if (cfg.public) {
      router.get(base, (req, res, next) => (req.query.admin ? next('route') : next()), wrap(async (_req, res) => {
        res.json({ items: await Model.find(publicFilter(name)).sort(cfg.sort).populate(name === 'blog' ? 'category tags' : '').limit(100).lean() });
      }));
      router.get(`${base}/slug/:slug`, wrap(async (req, res) => {
        const item = await Model.findOne({ slug: str(req.params.slug), ...publicFilter(name) }).lean();
        if (!item) throw new HttpError(404, 'Not found');
        res.json({ item });
      }));
    }

    router.get(base, requireAuth, wrap(async (req, res) => {
      const page = Math.max(1, parseInt(str(req.query.page), 10) || 1);
      const limit = Math.min(200, Math.max(1, parseInt(str(req.query.limit), 10) || 10));
      const filter = {};
      const q = str(req.query.q).trim();
      if (q) filter.$or = cfg.search.map((f) => ({ [f]: new RegExp(escapeRegex(q), 'i') }));
      if (str(req.query.status)) filter.status = str(req.query.status);
      const [items, total] = await Promise.all([
        Model.find(filter).sort(cfg.sort).skip((page - 1) * limit).limit(limit).populate(cfg.populate || '').lean(),
        Model.countDocuments(filter),
      ]);
      res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
    }));

    router.get(`${base}/:id`, requireAuth, wrap(async (req, res) => {
      const item = await Model.findById(req.params.id).lean();
      if (!item) throw new HttpError(404, 'Not found');
      res.json({ item });
    }));

    router.post(base, requireAuth, wrap(async (req, res) => {
      const data = prepare(name, req.body);
      if (cfg.sort.order && data.order === undefined) data.order = await Model.countDocuments();
      const item = await Model.create(data);
      logActivity(req, 'created', cfg.label, item.title || item.name || item.clientName || item.from);
      res.status(201).json({ item });
    }));

    router.put(`${base}/reorder`, requireAuth, wrap(async (req, res) => {
      const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
      if (ids.length) await Model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { order } } })));
      res.json({ message: 'Order saved' });
    }));

    const update = wrap(async (req, res) => {
      const item = await Model.findById(req.params.id);
      if (!item) throw new HttpError(404, 'Not found');
      const oldSlug = item.slug;
      const wasLive = item.status === 'published' || (item.status === 'scheduled' && item.publishedAt <= new Date());
      item.set(prepare(name, req.body, item));
      await item.save();
      if (cfg.path && wasLive && oldSlug !== item.slug) await addRedirect(cfg.path + oldSlug, cfg.path + item.slug);
      logActivity(req, 'updated', cfg.label, item.title || item.name || item.clientName || item.from);
      res.json({ item });
    });
    router.put(`${base}/:id`, requireAuth, update);
    router.patch(`${base}/:id`, requireAuth, update);

    router.delete(`${base}/:id`, requireAuth, wrap(async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) throw new HttpError(404, 'Not found');
      if (name === 'categories') await BlogPost.updateMany({ category: item._id }, { category: null });
      if (name === 'project-categories') await Project.updateMany({ category: item._id }, { category: null });
      if (name === 'tags') await BlogPost.updateMany({ tags: item._id }, { $pull: { tags: item._id } });
      if (name === 'testimonials') await Project.updateMany({ testimonial: item._id }, { testimonial: null });
      logActivity(req, 'deleted', cfg.label, item.title || item.name || item.clientName || item.from);
      res.json({ message: 'Deleted' });
    }));
  }
  return router;
}
