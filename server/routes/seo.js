import { Router } from 'express';
import { siteOrigin } from '../services/site.js';
import { Service, Project, BlogPost, BlogCategory, PageContent, SEOSettings, WebsiteSettings } from '../models/index.js';
import { publicFilter } from '../controllers/content.js';
import { wrap, escapeHtml } from '../utils/helpers.js';

const router = Router();

router.get('/robots.txt', wrap(async (_req, res) => {
  const s = await SEOSettings.findOne({ key: 'main' }).lean();
  const rules = s?.indexSite === false ? 'Disallow: /' : 'Allow: /\nDisallow: /admin\nDisallow: /api/';
  res.type('text/plain').send(`User-agent: *\n${rules}\n\nSitemap: ${siteOrigin(s)}/sitemap.xml\n`);
}));

// Built on every request, so publishing or deleting content is reflected immediately.
router.get('/sitemap.xml', wrap(async (_req, res) => {
  const s = await SEOSettings.findOne({ key: 'main' }).lean();
  const base = siteOrigin(s);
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
    const posts = await BlogPost.find({ ...publicFilter('blog'), ...indexable }).select('category updatedAt').lean();
    for (const c of await BlogCategory.find().select('slug').lean()) {
      const dates = posts.filter((p) => String(p.category) === String(c._id)).map((p) => p.updatedAt);
      if (dates.length) add(`/blog?category=${c.slug}`, new Date(Math.max(...dates)));
    }
  }
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
}));
// Optional plain-text summary for AI tools. It is not a ranking factor.
router.get('/llms.txt', wrap(async (_req, res) => {
  const [s, w, items] = await Promise.all([
    SEOSettings.findOne({ key: 'main' }).lean(), WebsiteSettings.findOne({ key: 'main' }).lean(),
    Service.find({ status: 'published', 'seo.noindex': { $ne: true } }).sort({ order: 1 }).select('title slug shortDescription').lean(),
  ]);
  if (s?.indexSite === false) return res.status(404).type('text/plain').send('Not found');
  const base = siteOrigin(s);
  const lines = [
    `# ${s?.orgName || w?.siteName || 'JustScale'}`, '', `> ${s?.orgDescription || s?.defaultDescription || ''}`, '',
    `Area served: ${s?.areaServed || 'Gujarat, India'}`, '', '## Services',
    ...items.map((i) => `- [${i.title}](${base}/services/${i.slug}): ${i.shortDescription}`),
    '', '## Company', `- [About](${base}/about)`, `- [Projects](${base}/projects)`, `- [Blog](${base}/blog)`, `- [Contact](${base}/contact)`,
  ];
  return res.type('text/plain').send(`${lines.join('\n')}\n`);
}));

// Google Search Console "HTML file" verification, set in Admin > SEO Settings.
router.get(/^\/(google[a-z0-9]+\.html)$/, wrap(async (req, res, next) => {
  const s = await SEOSettings.findOne({ key: 'main' }).lean();
  if (s?.googleHtmlFile !== req.params[0]) return next();
  return res.type('text/html').send(`google-site-verification: ${req.params[0]}`);
}));
export default router;
