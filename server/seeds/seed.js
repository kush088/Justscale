// Safe to run repeatedly: only creates what does not exist, so your edits are never overwritten.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Service, BlogCategory, BlogPost, ProjectCategory, PageContent, WebsiteSettings, SEOSettings, Navigation } from '../models/index.js';
import { isLocalUrl } from '../services/site.js';
import { slugify } from '../controllers/content.js';
import { pages } from './pages.js';
import { services, posts } from './content.js';

await connectDB();
const once = (Model, filter, doc) => Model.updateOne(filter, { $setOnInsert: doc }, { upsert: true, runValidators: true });

const process_ = [
  { title: 'Discover & audit', description: 'We review your website, goals and current search presence.' },
  { title: 'Plan', description: 'You get a prioritised list of actions, with the reason behind each one.' },
  { title: 'Implement', description: 'We carry out the agreed work and keep you informed.' },
  { title: 'Report & refine', description: 'We measure what changed and decide the next priorities together.' },
];
for (const [order, s] of services.entries()) {
  const [slug, title, icon, shortDescription, intro, benefits, deliverables, faqs] = s;
  await once(Service, { slug }, {
    slug, title, icon, shortDescription, order, status: 'published',
    description: intro.map((p) => `<p>${p}</p>`).join(''),
    benefits, deliverables, process: process_,
    faqs: faqs.map(([question, answer]) => ({ question, answer })),
    seo: { description: shortDescription },
  });
}

const categories = ['SEO', 'AEO', 'GEO', 'AI Search', 'Digital Marketing', 'Local SEO', 'SEO Guides', 'Industry Insights'];
for (const [order, name] of categories.entries()) await once(BlogCategory, { slug: slugify(name) }, { name, slug: slugify(name), order });
for (const name of ['SEO', 'Local SEO', 'E-commerce', 'Website Audit']) await once(ProjectCategory, { slug: slugify(name) }, { name, slug: slugify(name) });

for (const p of posts) {
  const category = await BlogCategory.findOne({ slug: p.category });
  await once(BlogPost, { slug: p.slug }, { ...p, category: category?._id, status: 'draft' });
}

for (const [key, name, data, seo] of pages) await once(PageContent, { key }, { key, name, data, seo });

await once(WebsiteSettings, { key: 'main' }, {
  key: 'main', siteName: 'JustScale', tagline: 'From Search to Success.', social: {},
  footerAbout: 'An independent digital marketing brand helping businesses grow through modern search strategies.',
  copyright: 'JustScale. All rights reserved.',
  footerLinks: [{ label: 'Privacy Policy', url: '/privacy-policy' }, { label: 'Terms and Conditions', url: '/terms-and-conditions' }],
});
await once(SEOSettings, { key: 'main' }, {
  key: 'main', websiteName: 'JustScale', defaultTitle: 'JustScale | SEO, AEO & GEO for Growing Businesses', titleTemplate: '%s | JustScale',
  defaultDescription: 'JustScale helps businesses improve search visibility, attract qualified traffic and grow through SEO and AI-powered search strategies.',
  canonicalDomain: isLocalUrl(env.siteUrl) ? '' : env.siteUrl, orgName: 'JustScale', orgDescription: 'Freelance SEO and digital marketing agency.', indexSite: true, language: 'en',
});
await once(Navigation, { key: 'main' }, {
  key: 'main', ctaLabel: 'Get Free SEO Audit', ctaUrl: '/free-seo-audit',
  items: [['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Projects', '/projects'], ['Blog', '/blog'], ['Contact', '/contact']].map(([label, url]) => ({ label, url, enabled: true })),
});

console.log('Seed complete.');
await mongoose.disconnect();
