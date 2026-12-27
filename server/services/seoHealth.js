// Site-wide SEO checks, run against the same metadata that visitors and search engines receive.
import { Service, Project, BlogPost, PageContent, SEOSettings, WebsiteSettings } from '../models/index.js';
import { publicFilter } from '../controllers/content.js';
import { getGlobal, getPageData } from './pageData.js';
import { siteOrigin, isLocalUrl, phoneDigits } from './site.js';

const PAGES = { home: '/', about: '/about', services: '/services', projects: '/projects', blog: '/blog', contact: '/contact', 'free-seo-audit': '/free-seo-audit', 'privacy-policy': '/privacy-policy', 'terms-and-conditions': '/terms-and-conditions' };

export async function linkTargets() {
  const [s, p, b] = await Promise.all([
    Service.find({ status: 'published' }).sort({ order: 1 }).select('title slug seo.focusKeyword').lean(),
    Project.find({ status: 'published' }).select('title slug seo.focusKeyword').lean(),
    BlogPost.find(publicFilter('blog')).select('title slug seo.focusKeyword').lean(),
  ]);
  const map = (list, prefix) => list.map((d) => ({ title: d.title, url: prefix + d.slug, keyword: d.seo?.focusKeyword || '' }));
  return [...map(s, '/services/'), ...map(p, '/projects/'), ...map(b, '/blog/'), { title: 'Contact', url: '/contact', keyword: '' }, { title: 'Free SEO Audit', url: '/free-seo-audit', keyword: 'free seo audit' }];
}

export async function siteHealth() {
  const global = await getGlobal();
  const pages = await PageContent.find({ key: { $in: Object.keys(PAGES) } }).select('key').lean();
  const paths = [...pages.map((p) => PAGES[p.key]), ...(await linkTargets()).map((t) => t.url)];
  const rows = [];
  for (const path of [...new Set(paths)]) {
    const { status, head } = await getPageData(path, {}, global);
    const meta = (n) => head.meta.find((m) => m.name === n)?.content || '';
    rows.push({ path, status, title: head.title, description: meta('description'), noindex: meta('robots').startsWith('noindex'), issues: [] });
  }
  for (const r of rows) {
    if (r.status !== 200) r.issues.push(`Returns status ${r.status}`);
    if (!r.title) r.issues.push('Missing title');
    else if (r.title.length > 65) r.issues.push(`Title is long (${r.title.length})`);
    else if (r.title.length < 30) r.issues.push(`Title is short (${r.title.length})`);
    if (!r.description) r.issues.push('Missing meta description');
    else if (r.description.length > 170) r.issues.push(`Description is long (${r.description.length})`);
    else if (r.description.length < 70) r.issues.push(`Description is short (${r.description.length})`);
    if (rows.some((x) => x !== r && x.title === r.title)) r.issues.push('Duplicate title');
    if (rows.some((x) => x !== r && x.description === r.description)) r.issues.push('Duplicate description');
    if (r.noindex) r.issues.push('Set to noindex');
  }
  const [seo, web] = await Promise.all([SEOSettings.findOne({ key: 'main' }).lean(), WebsiteSettings.findOne({ key: 'main' }).lean()]);
  const warnings = [];
  if (seo?.canonicalDomain && isLocalUrl(seo.canonicalDomain)) warnings.push('Canonical domain in SEO Settings is a local address. Change it to your real domain.');
  if (seo?.indexSite === false) warnings.push('The whole site is set to noindex.');
  if (!seo?.googleVerification && !seo?.googleHtmlFile) warnings.push('No Search Console verification saved (not needed if you verified by DNS).');
  if (!web?.social || !Object.values(web.social).some(Boolean)) warnings.push('No social profile links saved. They help confirm your business identity.');
  if (!web?.address) warnings.push('No business address saved. Local business structured data stays off until a real address is added.');
  for (const [label, n] of [['Phone', web?.phone], ['WhatsApp', web?.whatsapp]]) if (n && phoneDigits(n).length < 11) warnings.push(`${label} number has no country code.`);
  return { domain: siteOrigin(seo), warnings, pages: rows };
}
