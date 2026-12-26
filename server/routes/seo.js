import { Router } from 'express';
import { env } from '../config/env.js';
import { Service, Project, BlogPost, PageContent, SEOSettings } from '../models/index.js';
import { publicFilter } from '../controllers/content.js';
import { wrap, escapeHtml } from '../utils/helpers.js';

const router = Router();
const origin = (s) => (s?.canonicalDomain || env.siteUrl).replace(/\/$/, '');

router.get('/robots.txt', wrap(async (_req, res) => {
  const s = await SEOSettings.findOne({ key: 'main' }).lean();
  const rules = s?.indexSite === false ? 'Disallow: /' : 'Allow: /\nDisallow: /admin\nDisallow: /api/';
  res.type('text/plain').send(`User-agent: *\n${rules}\n\nSitemap: ${origin(s)}/sitemap.xml\n`);
}));

// Built on every request, so publishing or deleting content is reflected immediately.
router.get('/sitemap.xml', wrap(async (_req, res) => {
  const s = await SEOSettings.findOne({ key: 'main' }).lean();
  const base = origin(s);
  const urls = [];
  const add = (path, date) => urls.push(`<url><loc>${escapeHtml(base + path)}</loc>${date ? `<lastmod>${date.toISOString()}</lastmod>` : ''}</url>`);
  if (s?.indexSite !== false) {
    const indexable = { 'seo.noindex': { $ne: true } };
    const own = (d, path) => !d.seo?.canonical || d.seo.canonical === path || d.seo.canonical === base + path;
    const staticPages = { home: '/', about: '/about', services: '/services', projects: '/projects', blog: '/blog', contact: '/contact', 'free-seo-audit': '/free-seo-audit', 'privacy-policy': '/privacy-policy', 'terms-and-conditions': '/terms-and-conditions' };
    for (const p of await PageContent.find({ key: { $in: Object.keys(staticPages) }, ...indexable }).lean()) if (own(p, staticPages[p.key])) add(staticPages[p.key], p.updatedAt);
    for (const [Model, prefix, filter] of [[Service, '/services/', { status: 'published' }], [Project, '/projects/', { status: 'published' }], [BlogPost, '/blog/', publicFilter('blog')]]) {
      for (const d of await Model.find({ ...filter, ...indexable }).select('slug updatedAt seo.canonical').lean()) if (own(d, prefix + d.slug)) add(prefix + d.slug, d.updatedAt);
    }
  }
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
}));
export default router;
