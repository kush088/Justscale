import { env } from '../config/env.js';

const plain = (s = '') => String(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export function buildHead({ settings, seoSettings: s, path, name, description, seo = {}, image, type = 'website', breadcrumbs = [], schemas = [], faqs = [], noindex = false, dates }) {
  const origin = (s.canonicalDomain || env.siteUrl).replace(/\/$/, '');
  const abs = (u) => (!u ? undefined : /^https?:\/\//.test(u) ? u : origin + u);
  const siteName = s.websiteName || settings.siteName || 'JustScale';
  const title = seo.title || (path === '/' ? s.defaultTitle : (s.titleTemplate || '%s').replace('%s', name)) || name || siteName;
  const desc = seo.description || plain(description) || s.defaultDescription || '';
  const canonical = abs(seo.canonical) || origin + (path === '/' ? '/' : path);
  const ogImage = abs(seo.ogImage || image || s.defaultImage);
  const index = !(noindex || seo.noindex || s.indexSite === false);
  const meta = [
    { name: 'description', content: desc },
    { name: 'robots', content: `${index ? 'index' : 'noindex'},${seo.nofollow ? 'nofollow' : 'follow'}` },
    { name: 'keywords', content: [seo.focusKeyword, seo.keywords].filter(Boolean).join(', ') },
    { property: 'og:type', content: type },
    { property: 'og:site_name', content: siteName },
    { property: 'og:title', content: seo.ogTitle || title },
    { property: 'og:description', content: seo.ogDescription || desc },
    { property: 'og:url', content: canonical },
    { property: 'og:image', content: ogImage },
    { property: 'og:image:alt', content: ogImage && (seo.imageAlt || seo.ogTitle || title) },
    { name: 'twitter:card', content: seo.twitterCard || 'summary_large_image' },
    { name: 'twitter:title', content: seo.twitterTitle || seo.ogTitle || title },
    { name: 'twitter:description', content: seo.twitterDescription || seo.ogDescription || desc },
    { name: 'twitter:image', content: abs(seo.twitterImage) || ogImage },
    { name: 'google-site-verification', content: s.googleVerification },
    { name: 'msvalidate.01', content: s.bingVerification },
  ].filter((m) => m.content);

  const jsonld = [];
  if (seo.schemaEnabled !== false) {
    const orgId = `${origin}/#organization`;
    jsonld.push({
      '@type': 'Organization', '@id': orgId, name: s.orgName || siteName, url: origin,
      logo: abs(s.orgLogo || settings.logo), description: s.orgDescription || undefined,
      email: s.orgEmail || settings.email || undefined, telephone: s.orgPhone || settings.phone || undefined,
      address: s.orgAddress || settings.address || undefined,
      sameAs: [...(s.socialProfiles || []), ...Object.values(settings.social || {})].filter(Boolean),
    });
    jsonld.push({ '@type': 'WebSite', '@id': `${origin}/#website`, url: origin, name: siteName, publisher: { '@id': orgId }, inLanguage: s.language || 'en' });
    jsonld.push({ '@type': 'WebPage', '@id': `${canonical}#webpage`, url: canonical, name: title, description: desc, isPartOf: { '@id': `${origin}/#website` }, datePublished: dates?.published, dateModified: dates?.modified });
    if (breadcrumbs.length > 1) jsonld.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: origin + b.path })) });
    for (const sc of schemas) jsonld.push(sc({ origin, abs, orgId, canonical, desc }));
    if (faqs?.length) jsonld.push({ '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) });
  }
  const links = [{ rel: 'canonical', href: canonical }];
  return { title, lang: s.language || 'en', meta, links, jsonld: jsonld.length ? { '@context': 'https://schema.org', '@graph': jsonld } : null };
}
