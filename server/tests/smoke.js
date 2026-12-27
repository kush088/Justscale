// End-to-end checks against a throwaway database (run "npm run build" first). Needs a running MongoDB.
import assert from 'assert/strict';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/justscale_test';
Object.assign(process.env, { NODE_ENV: 'production', MONGODB_URI: uri, JWT_SECRET: 'test-secret-test-secret-test-secret-123', SITE_URL: 'http://localhost:5099', SMTP_HOST: '', CLOUDINARY_CLOUD_NAME: '', ADMIN_EMAIL: 'test@example.com', ADMIN_PASSWORD: 'TestPassword123', ADMIN_NAME: 'Tester' });

const { default: mongoose } = await import('mongoose');
await mongoose.connect(uri);
await mongoose.connection.dropDatabase();
for (const s of ['seeds/seed.js', 'seeds/createAdmin.js']) execFileSync('node', [s], { cwd: dir, env: process.env, stdio: 'ignore' });
const { createApp } = await import('../app.js');
await mongoose.syncIndexes();
const server = (await createApp()).listen(5099);
const base = 'http://localhost:5099';
let cookie = '';
let passed = 0;

async function call(method, url, body, { auth = true, headers = {} } = {}) {
  const form = body instanceof FormData;
  const res = await fetch(base + url, {
    method, redirect: 'manual',
    headers: { 'x-requested-with': 'justscale', ...(body && !form ? { 'content-type': 'application/json' } : {}), ...(auth && cookie ? { cookie } : {}), ...headers },
    body: body && !form ? JSON.stringify(body) : body,
  });
  const type = res.headers.get('content-type') || '';
  return { status: res.status, headers: res.headers, body: type.includes('json') ? await res.json() : await res.text() };
}
async function test(name, fn) {
  try { await fn(); passed += 1; console.log('  ok', name); } catch (e) { console.log('  FAIL', name, '\n   ', e.message); process.exitCode = 1; }
}

await test('public pages are server rendered with metadata', async () => {
  for (const p of ['/', '/about', '/services', '/services/seo', '/services/aeo', '/services/local-seo', '/projects', '/blog', '/contact', '/free-seo-audit', '/privacy-policy', '/terms-and-conditions']) {
    const r = await call('GET', p);
    assert.equal(r.status, 200, p);
    assert.match(r.body, /<h1[ >]/, `${p} has no h1`);
    assert.equal(r.body.match(/<h1[ >]/g).length, 1, `${p} has several h1`);
    assert.match(r.body, /rel="canonical"/);
    assert.match(r.body, /application\/ld\+json/);
  }
});
await test('missing pages return 404 and trailing slashes 301', async () => {
  for (const p of ['/nope', '/services/nope', '/blog/nope', '/a/b/c', '/wp-login.php']) assert.equal((await call('GET', p)).status, 404, p);
  assert.equal((await call('GET', '/about/')).status, 301);
});
await test('robots, sitemap and admin noindex', async () => {
  assert.match((await call('GET', '/robots.txt')).body, /Sitemap: http/);
  const map = (await call('GET', '/sitemap.xml')).body;
  assert.match(map, /\/services\/seo</);
  assert.doesNotMatch(map, /seo-aeo-geo-difference/, 'draft leaked into sitemap');
  assert.match((await call('GET', '/admin/login')).headers.get('x-robots-tag'), /noindex/);
});
await test('production addresses are never localhost; bad URLs are not 200', async () => {
  const home = (await call('GET', '/')).body;
  assert.match(home, /rel="canonical" href="https:\/\/justscale\.in\/"/);
  assert.doesNotMatch(home, /localhost/);
  assert.match(home, /og\/?-?default\.png|og-default\.png/);
  assert.match(home, /<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-[A-Z0-9]+" nonce=/);
  assert.equal((home.match(/gtag\('config'/g) || []).length, 1);
  for (const p of ['/blog?page=99', '/blog?category=nope', '/blog?tag=nope']) assert.equal((await call('GET', p)).status, 404, p);
  for (const [from, to] of [['/About?x=1', '/about?x=1'], ['/index.html', '/']]) {
    const r = await call('GET', from);
    assert.equal(r.status, 301, from);
    assert.equal(r.headers.get('location'), to);
  }
  for (const p of ['/og-default.png', '/logo.png', '/llms.txt']) assert.equal((await call('GET', p)).status, 200, p);
  assert.doesNotMatch((await call('GET', '/sitemap.xml')).body, /localhost/);
});
await test('protected endpoints reject anonymous and cross-site requests', async () => {
  for (const u of ['/api/dashboard', '/api/contact', '/api/media', '/api/services?admin=1', '/api/settings', '/api/redirects', '/api/admins']) assert.equal((await call('GET', u, null, { auth: false })).status, 401, u);
  assert.equal((await call('POST', '/api/services', { title: 'x' }, { auth: false })).status, 401);
  assert.equal((await call('POST', '/api/contact', {}, { headers: { 'x-requested-with': '' } })).status, 403);
});
await test('login', async () => {
  assert.equal((await call('POST', '/api/auth/login', { email: 'test@example.com', password: 'wrong' })).status, 401);
  const r = await call('POST', '/api/auth/login', { email: 'test@example.com', password: 'TestPassword123' });
  assert.equal(r.status, 200);
  cookie = r.headers.get('set-cookie').split(';')[0];
  assert.match(r.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/);
});
await test('leads: validate, save, list, update, export, delete', async () => {
  assert.equal((await call('POST', '/api/audit-requests', { name: 'A' }, { auth: false })).status, 400);
  assert.equal((await call('POST', '/api/audit-requests', { name: '=HYPERLINK(1)', email: 'a@b.co', website: 'example.com' }, { auth: false })).status, 201);
  assert.equal((await call('POST', '/api/contact', { name: 'Asha', email: 'asha@example.com', message: 'Hello there' }, { auth: false })).status, 201);
  const list = (await call('GET', '/api/audit-requests')).body;
  assert.equal(list.total, 1);
  const id = list.items[0]._id;
  assert.equal((await call('GET', '/api/dashboard')).body.unread, 2);
  assert.equal((await call('PATCH', `/api/audit-requests/${id}`, { status: 'Contacted', notes: 'called' })).body.item.status, 'Contacted');
  assert.equal((await call('PATCH', `/api/audit-requests/${id}`, { status: 'Bogus' })).status, 400);
  assert.match((await call('GET', '/api/audit-requests/export')).body, /"'=HYPERLINK/);
  assert.equal((await call('GET', `/api/audit-requests/${id}`)).status, 200);
  assert.equal((await call('DELETE', `/api/audit-requests/${id}`)).status, 200);
});
await test('service CRUD, slug redirect, sitemap update, sanitising', async () => {
  const made = await call('POST', '/api/services', { title: 'Test Service', shortDescription: 'Short', description: '<h1>Big</h1><script>alert(1)</script><p onclick="x()">ok</p>', status: 'published' });
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const { item } = made.body;
  assert.equal(item.slug, 'test-service');
  assert.equal(item.description, '<h2>Big</h2><p>ok</p>');
  assert.equal((await call('POST', '/api/services', { title: 'Test Service', shortDescription: 'x' })).status, 409);
  assert.equal((await call('PUT', `/api/services/${item._id}`, { slug: 'renamed-service' })).status, 200);
  const moved = await call('GET', '/services/test-service');
  assert.equal(moved.status, 301);
  assert.equal(moved.headers.get('location'), '/services/renamed-service');
  assert.match((await call('GET', '/sitemap.xml')).body, /renamed-service/);
  await call('PATCH', `/api/services/${item._id}`, { status: 'unpublished' });
  assert.equal((await call('GET', '/services/renamed-service')).status, 404);
  assert.doesNotMatch((await call('GET', '/sitemap.xml')).body, /renamed-service/);
  assert.equal((await call('DELETE', `/api/services/${item._id}`)).status, 200);
});
await test('project with metrics, category and testimonial', async () => {
  const t = (await call('POST', '/api/testimonials', { clientName: 'Sample Client', text: 'Test only', rating: 5, status: 'published' })).body.item;
  const c = (await call('GET', '/api/project-categories?admin=1')).body.items[0];
  const r = await call('POST', '/api/projects', { title: 'Sample Case', shortDescription: 'Test', status: 'published', testimonial: t._id, category: c._id, beforeMetrics: [{ label: 'Clicks', value: '1' }], afterMetrics: [{ label: 'Clicks', value: '2' }], gallery: [] });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const page = await call('GET', '/projects/sample-case');
  assert.equal(page.status, 200);
  assert.match(page.body, /Before and after/);
  assert.match(page.body, /Client testimonial/);
});
await test('blog drafts are hidden, scheduling and publishing work', async () => {
  assert.equal((await call('GET', '/blog/local-seo-checklist')).status, 404);
  const post = (await call('GET', '/api/blog?admin=1&q=checklist')).body.items[0];
  assert.equal((await call('PUT', `/api/blog/${post._id}`, { status: 'scheduled', publishedAt: '2001-01-01' })).status, 400);
  assert.equal((await call('PUT', `/api/blog/${post._id}`, { status: 'scheduled', publishedAt: new Date(Date.now() + 86400000).toISOString() })).status, 200);
  assert.equal((await call('GET', '/blog/local-seo-checklist')).status, 404);
  assert.equal((await call('PUT', `/api/blog/${post._id}`, { status: 'published', faqs: [{ question: 'Is it free?', answer: 'Yes </script><b>' }] })).status, 200);
  const page = await call('GET', '/blog/local-seo-checklist');
  assert.equal(page.status, 200);
  for (const re of [/BlogPosting/, /FAQPage/, /BreadcrumbList/, /Table of contents/, /id="get-your-details-right"/]) assert.match(page.body, re);
  assert.doesNotMatch(page.body, /Yes <\/script>/, 'unescaped content');
  assert.match((await call('GET', '/blog?category=local-seo')).body, /A Simple Local SEO Checklist/);
});
await test('page content, settings, navigation and SEO changes reach the site', async () => {
  const home = (await call('GET', '/api/pages/home')).body.item;
  home.data.hero.headline1 = 'Edited Headline.';
  assert.equal((await call('PUT', '/api/pages/home', { data: home.data, seo: { title: 'Custom Home Title' } })).status, 200);
  assert.equal((await call('PUT', '/api/settings', { email: 'hello@example.com', social: { instagram: 'https://instagram.com/x' }, whatsapp: '911234567890' })).status, 200);
  assert.equal((await call('PUT', '/api/seo', { ga4Id: 'G-ABC12345', googleVerification: 'verify-me' })).status, 200);
  assert.equal((await call('PUT', '/api/seo', { ga4Id: '<script>' })).status, 400);
  assert.equal((await call('PUT', '/api/navigation', { items: [{ label: 'Only Link', url: '/about', enabled: true }] })).status, 200);
  const r = await call('GET', '/');
  for (const re of [/Edited Headline/, /<title data-seo>Custom Home Title/, /hello@example.com/, /wa\.me\/911234567890/, /verify-me/, /G-ABC12345/, /Only Link/]) assert.match(r.body, re);
  assert.match(r.headers.get('content-security-policy'), /nonce-/);
});
await test('media upload, alt text, in-use protection, delete', async () => {
  const sharp = (await import('sharp')).default;
  const png = await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#a8e6a3' } }).png().toBuffer();
  const form = new FormData();
  form.append('files', new Blob([png], { type: 'image/png' }), 'sample.png');
  const up = await call('POST', '/api/media', form);
  assert.equal(up.status, 201, JSON.stringify(up.body));
  const m = up.body.items[0];
  assert.equal((await call('GET', m.url.replace('-w1600', '-w480'))).status, 200);
  assert.equal((await call('PATCH', `/api/media/${m._id}`, { alt: 'Green' })).body.item.alt, 'Green');
  await call('PUT', '/api/settings', { logo: m.url });
  assert.equal((await call('DELETE', `/api/media/${m._id}`)).status, 409);
  await call('PUT', '/api/settings', { logo: '' });
  assert.equal((await call('DELETE', `/api/media/${m._id}`)).status, 200);
  const bad = new FormData();
  bad.append('files', new Blob(['<svg onload=alert(1)>'], { type: 'image/png' }), 'x.png');
  assert.equal((await call('POST', '/api/media', bad)).status, 400);
});
await test('SEO tools: health report, link targets, verification file, redirect chains', async () => {
  const health = (await call('GET', '/api/seo/health')).body;
  assert.ok(health.pages.length > 10, JSON.stringify(health).slice(0, 200));
  assert.equal(health.domain, 'https://justscale.in');
  assert.ok((await call('GET', '/api/seo/link-targets')).body.items.some((t) => t.url === '/services/seo'));
  assert.equal((await call('GET', '/api/seo/health', null, { auth: false })).status, 401);
  assert.equal((await call('GET', '/google1234abcd.html')).status, 404);
  assert.equal((await call('PUT', '/api/seo', { canonicalDomain: 'http://localhost:5000' })).status, 400);
  assert.equal((await call('PUT', '/api/seo', { googleHtmlFile: 'google1234abcd.html' })).status, 200);
  assert.equal((await call('GET', '/google1234abcd.html')).body, 'google-site-verification: google1234abcd.html');
  await call('POST', '/api/redirects', { from: '/old-a', to: '/old-b' });
  await call('POST', '/api/redirects', { from: '/old-b', to: '/about' });
  assert.equal((await call('GET', '/old-a')).headers.get('location'), '/about');
});
await test('editor role is restricted', async () => {
  assert.equal((await call('POST', '/api/admins', { name: 'Ed', email: 'ed@example.com', password: 'EditorPass123', role: 'editor' })).status, 201);
  const boss = cookie;
  cookie = (await call('POST', '/api/auth/login', { email: 'ed@example.com', password: 'EditorPass123' }, { auth: false })).headers.get('set-cookie').split(';')[0];
  for (const u of ['/api/contact', '/api/analytics', '/api/admins', '/api/redirects']) assert.equal((await call('GET', u)).status, 403, u);
  assert.equal((await call('PUT', '/api/settings', { siteName: 'x' })).status, 403);
  const dash = (await call('GET', '/api/dashboard')).body;
  assert.equal(dash.notifications.length, 0);
  assert.ok((await call('GET', '/api/dashboard/search?q=asha')).body.items.length === 0, 'editor can search leads');
  cookie = boss;
});
await test('analytics shows setup state, search works, logout revokes session', async () => {
  assert.equal((await call('GET', '/api/analytics')).body.status.ga4, false);
  assert.ok((await call('GET', '/api/dashboard/search?q=seo')).body.items.length);
  assert.equal((await call('POST', '/api/auth/logout')).status, 200);
  assert.equal((await call('GET', '/api/auth/me')).status, 401);
});

console.log(`\n${passed} checks passed${process.exitCode ? ', some FAILED' : ''}`);
server.close();
await mongoose.disconnect();
