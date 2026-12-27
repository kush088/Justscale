import { Service, Project, BlogPost, BlogCategory, Tag, Testimonial, PageContent, WebsiteSettings, SEOSettings, Navigation } from '../models/index.js';
import { publicFilter } from '../controllers/content.js';
import { buildHead } from './head.js';
import { escapeRegex } from '../utils/helpers.js';

const CARD = 'title slug shortDescription icon image featured';
const PROJECT_CARD = 'title slug industry serviceCategory shortDescription image afterMetrics featured category seo.imageAlt';
const POST_CARD = 'title slug excerpt image imageAlt authorName category publishedAt content featured';
const published = { status: 'published' };
const readingTime = (html = '') => Math.max(1, Math.round(html.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length / 220));
const card = ({ content, ...p }) => ({ ...p, readingTime: readingTime(content) });

export async function getGlobal() {
  const [settings, seo, navigation, services] = await Promise.all([
    WebsiteSettings.findOne({ key: 'main' }).lean(), SEOSettings.findOne({ key: 'main' }).lean(), Navigation.findOne({ key: 'main' }).lean(),
    Service.find(published).sort({ order: 1 }).select('title slug').lean(),
  ]);
  return {
    settings: settings || {}, navigation: navigation || { items: [] }, services,
    tracking: { ga4Id: seo?.ga4Id || '', gtmId: seo?.gtmId || '' },
    seo: seo || {},
  };
}

const services = () => Service.find(published).sort({ order: 1 }).select(CARD).lean();
const projects = (filter = {}, limit = 60) => Project.find({ ...published, ...filter }).sort({ order: 1, createdAt: -1 }).limit(limit).select(PROJECT_CARD).populate('category').lean();
const posts = async (filter = {}, limit = 9, skip = 0, sort = { publishedAt: -1 }) => (await BlogPost.find({ ...publicFilter('blog'), ...filter }).sort(sort).skip(skip).limit(limit).select(POST_CARD).populate('category').lean()).map(card);
const testimonials = () => Testimonial.find(published).sort({ order: 1 }).lean();
const pageDoc = async (key) => (await PageContent.findOne({ key }).lean()) || { data: {}, seo: {}, name: key };

export async function getPageData(pathname, query = {}, global) {
  global ||= await getGlobal();
  const base = { settings: global.settings, seoSettings: global.seo, path: pathname };
  const crumbs = (...items) => [{ name: 'Home', path: '/' }, ...items];
  const ok = (route, data, head) => ({ status: 200, route, data, head: buildHead({ ...base, ...head }) });
  const notFound = () => ({ status: 404, route: 'notfound', data: {}, head: buildHead({ ...base, name: 'Page not found', noindex: true, seo: { schemaEnabled: false } }) });
  const parts = pathname.split('/').filter(Boolean);
  const [section, slug] = parts;
  if (parts.length > 2) return notFound();
  const label = (item) => item.seo?.breadcrumbTitle || item.title;

  if (!section) {
    const page = await pageDoc('home');
    const [sv, pr, ts, ps, cta] = await Promise.all([services(), projects({}, 12), testimonials(), posts({}, 3, 0, { featured: -1, publishedAt: -1 }), pageDoc('cta')]);
    const featured = sv.filter((s) => s.featured);
    const fp = pr.filter((p) => p.featured);
    return ok('home', { page: page.data, cta: cta.data, services: featured.length ? featured : sv, projects: (fp.length ? fp : pr).slice(0, 4), testimonials: ts, posts: ps },
      { name: 'Home', seo: page.seo, description: page.data.hero?.description, faqs: page.data.faqs });
  }

  const simple = { about: ['About Us', 'about'], contact: ['Contact Us', 'contact'], 'free-seo-audit': ['Free SEO Audit', 'audit'], 'privacy-policy': ['Privacy Policy', 'legal'], 'terms-and-conditions': ['Terms and Conditions', 'legal'] };
  if (simple[section] && !slug) {
    const [name, route] = simple[section];
    const page = await pageDoc(section);
    const cta = route === 'about' ? (await pageDoc('cta')).data : undefined;
    return ok(route, { page: page.data, cta, updatedAt: page.updatedAt }, {
      name, seo: page.seo, description: page.data.description || page.data.intro, faqs: page.data.faqs,
      pageType: { about: 'AboutPage', contact: 'ContactPage' }[section],
      breadcrumbs: crumbs({ name: page.seo?.breadcrumbTitle || name, path: pathname }), dates: { modified: page.updatedAt },
    });
  }

  if (section === 'services') {
    if (!slug) {
      const page = await pageDoc('services');
      const [sv, cta] = await Promise.all([services(), pageDoc('cta')]);
      return ok('services', { page: page.data, services: sv, cta: cta.data }, { name: 'Services', seo: page.seo, pageType: 'CollectionPage', description: page.data.description, faqs: page.data.faqs, breadcrumbs: crumbs({ name: 'Services', path: '/services' }) });
    }
    const item = await Service.findOne({ slug, ...published }).lean();
    if (!item) return notFound();
    const [all, cta] = await Promise.all([services(), pageDoc('cta')]);
    // The three services after this one, so every service page receives internal links.
    const at = all.findIndex((x) => String(x._id) === String(item._id));
    const others = [...all.slice(at + 1), ...all.slice(0, at)].slice(0, 3);
    return ok('service', { item, related: others, cta: cta.data }, {
      name: item.title, seo: item.seo, description: item.shortDescription, image: item.image, faqs: item.faqs,
      breadcrumbs: crumbs({ name: 'Services', path: '/services' }, { name: label(item), path: pathname }),
      dates: { published: item.createdAt, modified: item.updatedAt },
      schemas: [({ orgId, canonical, desc }) => ({ '@type': 'Service', name: item.title, description: desc, url: canonical, provider: { '@id': orgId } })],
    });
  }

  if (section === 'projects') {
    if (!slug) {
      const page = await pageDoc('projects');
      const [pr, cta] = await Promise.all([projects(), pageDoc('cta')]);
      return ok('projects', { page: page.data, projects: pr, cta: cta.data }, { name: 'Projects', seo: page.seo, pageType: 'CollectionPage', description: page.data.description, breadcrumbs: crumbs({ name: 'Projects', path: '/projects' }) });
    }
    const item = await Project.findOne({ slug, ...published }).populate({ path: 'testimonial', match: published }).populate('category').lean();
    if (!item) return notFound();
    const cta = (await pageDoc('cta')).data;
    return ok('project', { item, cta }, {
      name: item.title, seo: item.seo, description: item.shortDescription, image: item.image, type: 'article',
      breadcrumbs: crumbs({ name: 'Projects', path: '/projects' }, { name: label(item), path: pathname }),
      dates: { published: item.createdAt, modified: item.updatedAt },
      schemas: [({ abs, orgId, canonical, desc }) => ({ '@type': 'Article', headline: item.title, description: desc, image: abs(item.image), datePublished: item.createdAt, dateModified: item.updatedAt, mainEntityOfPage: canonical, author: { '@id': orgId }, publisher: { '@id': orgId } })],
    });
  }

  if (section === 'blog') {
    if (!slug) {
      const page = await pageDoc('blog');
      const [categories, tags] = await Promise.all([BlogCategory.find().sort({ order: 1 }).lean(), Tag.find().sort({ name: 1 }).lean()]);
      const filter = {};
      const cat = categories.find((c) => c.slug === query.category);
      const tag = tags.find((t) => t.slug === query.tag);
      if (query.category) filter.category = cat?._id || null;
      if (query.tag) filter.tags = tag?._id || null;
      const q = typeof query.q === 'string' ? query.q.slice(0, 80) : '';
      if (q) filter.$or = [{ title: new RegExp(escapeRegex(q), 'i') }, { excerpt: new RegExp(escapeRegex(q), 'i') }];
      const current = Math.max(1, parseInt(query.page, 10) || 1);
      const [list, total] = await Promise.all([posts(filter, 9, (current - 1) * 9), BlogPost.countDocuments({ ...publicFilter('blog'), ...filter })]);
      const filtered = Boolean(q || query.tag);
      // Unknown categories, tags and page numbers are real 404s, not empty 200 pages.
      const lastPage = Math.max(1, Math.ceil(total / 9));
      if ((query.category && !cat) || (query.tag && !tag) || current > lastPage) return notFound();
      const heading = cat ? `${cat.name} articles` : 'Blog';
      const qs = new URLSearchParams();
      if (cat) qs.set('category', cat.slug);
      if (current > 1) qs.set('page', current);
      const canonicalPath = qs.toString() ? `/blog?${qs}` : undefined;
      return ok('blog', { page: page.data, posts: list, categories, current, pages: Math.max(1, Math.ceil(total / 9)), filters: { category: cat?.slug || '', tag: tag?.slug || '', q } }, {
        name: current > 1 ? `${heading} - page ${current}` : heading, pageType: 'CollectionPage', seo: { ...page.seo, ...(cat || current > 1 ? { title: undefined, description: undefined } : {}), ...(canonicalPath ? { canonical: canonicalPath } : {}) },
        description: cat ? cat.description || `${cat.name} articles and practical guides from JustScale.` : current > 1 ? `Page ${current} of JustScale articles on search and digital marketing.` : page.data.description, noindex: filtered, breadcrumbs: crumbs({ name: 'Blog', path: '/blog' }),
      });
    }
    const item = await BlogPost.findOne({ slug, ...publicFilter('blog') }).populate('category tags').lean();
    if (!item) return notFound();
    let related = await posts({ _id: { $ne: item._id }, category: item.category?._id || null }, 3);
    if (!related.length) related = await posts({ _id: { $ne: item._id } }, 3);
    const cta = (await pageDoc('cta')).data;
    return ok('article', { item: { ...item, readingTime: readingTime(item.content) }, related, cta }, {
      name: item.title, seo: { imageAlt: item.imageAlt, ...item.seo }, description: item.excerpt, image: item.image, type: 'article', faqs: item.faqs,
      breadcrumbs: crumbs({ name: 'Blog', path: '/blog' }, { name: label(item), path: pathname }),
      dates: { published: item.publishedAt, modified: item.updatedAt },
      schemas: [
        ({ abs, orgId, canonical, desc }) => ({
          '@type': 'BlogPosting', headline: item.title, description: desc, image: abs(item.image), datePublished: item.publishedAt, dateModified: item.updatedAt,
          mainEntityOfPage: canonical, publisher: { '@id': orgId },
          author: item.authorName === (global.settings.siteName || 'JustScale') ? { '@id': orgId } : { '@type': 'Person', name: item.authorName, description: item.authorBio || undefined },
        }),
      ],
    });
  }
  return notFound();
}
