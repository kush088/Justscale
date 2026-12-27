# JustScale SEO audit report (27 December 2026)

Audited: the live site (homepage and SEO service page) and the code in `kush088/Justscale` at commit d323b5e. **Nothing has been deployed or pushed; the live site is unchanged until you deploy.**

## 1. Issues discovered
| Priority | Issue | Evidence |
|---|---|---|
| Critical | Canonical and og:url point to `http://localhost:5000`, telling search engines the real page lives on your computer | Seen live on / and /services/seo |
| Critical | Google Analytics setup script is blocked by the site's own Content Security Policy | Reproduced locally from the production headers |
| High | WhatsApp link has no country code (`wa.me/9016480817`) | Seen live |
| High | `/blog?page=999`, unknown categories and tags returned 200; `/index.html` served an empty duplicate page | Reproduced |
| High | No social sharing image; no conversion events | Code |
| Medium | Same three "related services" on every page, so most services got few internal links | Code |
| Medium | Short, repeated-style service meta descriptions; no focus keywords | Seed data |
| Medium | No staging protection, no www redirect, mixed-case URLs returned 404 | Code |
| Medium | Listing pages skipped from H1 to H3; some faint text failed contrast | Code, Lighthouse |
| Low | Unused `meta keywords` published your keyword list | Code |

Already good: server-side rendering, one H1 per page, dynamic sitemap and robots.txt, JSON-LD, automatic 301 on slug change, redirect manager, admin noindex, drafts and scheduling, image resizing to WebP, long-term asset caching, compression.

## 2. Issues fixed
- Localhost can no longer reach canonicals, Open Graph, sitemap, robots, schema or emails in production, even if saved in the database.
- Google tag is injected once, with the security nonce, in production only, never on admin or staging pages.
- Events: `generate_lead` (after a form is saved), `whatsapp_click`, `phone_click`, `email_click`, `consultation_click`. No personal data is sent.
- 10-digit Indian numbers get +91 in WhatsApp, phone and schema.
- Real 404s; single-hop 301s for chains, capitals, `/index.html`, www and http.
- Preview hosts (`*.hostingersite.com`, `*.onrender.com`) and `SITE_NOINDEX=true` are noindexed.
- Default social image and logo; AboutPage, ContactPage, CollectionPage and case study Article schema; areas served; business schema only when a real address exists.
- Rotating related services, category URLs in the sitemap, `/llms.txt` (optional, not a ranking factor), Google HTML-file verification.
- Admin: character counters, breadcrumb title, readiness indicator, link suggestions, site-wide health check, areas served.
- Content script: unique titles, descriptions and focus keywords; four **draft** services.

## 3. Files created
- server/services/site.js, server/services/seoHealth.js
- server/seeds/seoContent.js, server/seeds/seoUpdate.js
- client/src/utils/phone.js, client/src/utils/track.js, client/src/admin/SiteHealth.jsx
- client/public/og-default.png, client/public/logo.png
- docs/SEO-REPORT.md, docs/KEYWORD-MAP.md

## 4. Files modified
- .env.example
- client/index.html
- client/src/admin/Resource.jsx
- client/src/admin/SeoPanel.jsx
- client/src/admin/Settings.jsx
- client/src/components/ArticleView.jsx
- client/src/components/LeadForm.jsx
- client/src/layouts/PublicLayout.jsx
- client/src/main.jsx
- client/src/pages/Blog.jsx
- client/src/pages/Other.jsx
- client/src/pages/Projects.jsx
- client/src/pages/Services.jsx
- package.json
- server/app.js
- server/config/env.js
- server/controllers/admin.js
- server/controllers/auth.js
- server/controllers/leads.js
- server/models/SEOSettings.js
- server/models/shared.js
- server/package.json
- server/routes/api.js
- server/routes/render.js
- server/routes/seo.js
- server/seeds/seed.js
- server/services/head.js
- server/services/pageData.js
- server/tests/smoke.js
- client/dist (rebuilt production output)

## Test results (local, production mode, sample data from the seed)
- 15 of 15 end-to-end checks pass (13 existing, 2 new). Production build succeeds.
- 28 linked pages crawled, 20 in the sitemap: no broken links, duplicate titles or duplicate descriptions, one H1 each.
- No horizontal overflow at 360 px on the 9 routes checked.
- Lighthouse mobile on /, /services/seo, /contact (run before the final contrast tweak): performance 93-98, SEO 100, accessibility 95-96; LCP 0.8-0.9 s, CLS 0.001 or less, total blocking time 180-330 ms.

These are lab figures on a local machine without real network delay and with Google's tag blocked. INP can only be measured from real visitors (Search Console > Core Web Vitals).

Not tested: your live database, Hostinger's proxy behaviour, real GA4 delivery, Cloudinary, email, and Google's Rich Results Test.

## 5. Remaining issues
- No case studies, testimonials, social profiles or address. Only you can supply real ones. This is the biggest gap for trust and AI-search visibility.
- Service text is short. Add your own process, examples and answers to each page.
- The two sample blog posts are drafts. Expand and publish them. Posts have no individual author page; use your real name and bio as author.
- No city landing pages, on purpose (see KEYWORD-MAP.md).
- Public JavaScript is about 157 KB gzipped. The home page animation library is the first candidate to trim.
- The database is queried on every page view. Add caching if traffic grows.
- A cookie consent banner is not included. Check whether your international visitors need one.
- FAQ markup is valid, but do not expect FAQ rich results in Google.

## 6. Manual actions
1. On Hostinger set `SITE_URL=https://justscale.in` and `NODE_ENV=production`.
2. After deploying, run `npm run seo:update -- --dry-run`, then `npm run seo:update` with `MONGODB_URI` pointing to your Atlas database.
3. Admin > SEO Settings: confirm canonical domain `https://justscale.in`.
4. Review the four draft services; publish only what you offer.
5. Add social links, a real author bio and, if you have one, your business address.
6. Search Console: add a **Domain** property for justscale.in, copy the TXT record into your DNS, and Verify. Then submit `https://justscale.in/sitemap.xml`.
7. GA4 (Admin > Events): mark `generate_lead` and `whatsapp_click` as key events. Keep the tag in one place only (not also inside GTM).
8. Create a Google Business Profile if you meet Google's eligibility rules.

## 7. Deployment checklist
- [ ] Back up the Atlas database.
- [ ] Copy the files over your project, then `npm install`, `npm run build`, `npm test` (test uses a local throwaway database that it **erases**; never point TEST_MONGODB_URI at Atlas).
- [ ] `git add -A && git add -f client/dist && git commit -m "SEO fixes" && git push` (client/dist is tracked although .gitignore lists it).
- [ ] Redeploy and restart on Hostinger.

## 8. Post-deployment checklist
- [ ] View source on the homepage: canonical is `https://justscale.in/`, no "localhost".
- [ ] /robots.txt and /sitemap.xml show https://justscale.in.
- [ ] /nope returns 404; http and www redirect once, with no loop.
- [ ] GA4 Realtime shows your visit; browser console has no policy errors.
- [ ] WhatsApp button opens the right chat.
- [ ] Rich Results Test on the homepage and a service page.
- [ ] Search Console: URL Inspection > Request indexing for the main pages.
- [ ] After 2-4 weeks: review Pages (indexing) and search queries.

No ranking or AI-answer inclusion can be guaranteed.
