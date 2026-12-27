import express, { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { pathToFileURL } from 'url';
import { env, ROOT_DIR } from '../config/env.js';
import { Redirect } from '../models/index.js';
import { getGlobal, getPageData } from '../services/pageData.js';
import { publicGlobal } from '../controllers/public.js';
import { wrap, escapeHtml } from '../utils/helpers.js';
import { siteOrigin } from '../services/site.js';

const CLIENT = path.join(ROOT_DIR, 'client');
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function headHtml(head, nonce) {
  const tags = [`<title data-seo>${escapeHtml(head.title)}</title>`];
  for (const m of head.meta) tags.push(`<meta data-seo ${m.name ? 'name' : 'property'}="${m.name || m.property}" content="${escapeHtml(m.content)}">`);
  for (const l of head.links) tags.push(`<link data-seo rel="${l.rel}" href="${escapeHtml(l.href)}">`);
  if (head.jsonld) tags.push(`<script data-seo type="application/ld+json" nonce="${nonce}">${json(head.jsonld)}</script>`);
  return tags.join('\n');
}

function trackingHtml({ ga4Id, gtmId }, nonce) {
  let out = '';
  // The Google tag id saved in Admin > SEO Settings wins; otherwise the site's default property.
  if (!ga4Id && !gtmId) ga4Id = env.ga4Id;
  if (ga4Id) out += `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4Id}" nonce="${nonce}"></script><script nonce="${nonce}">window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4Id}')</script>`;
  if (gtmId) out += `<script nonce="${nonce}">(function(w,d,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':Date.now(),event:'gtm.js'});var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;j.nonce='${nonce}';d.head.appendChild(j)})(window,document,'dataLayer','${gtmId}')</script>`;
  return out;
}

export async function renderRouter(app) {
  const router = Router();
  let vite; let template; let render;
  if (env.prod) {
    const dist = path.join(CLIENT, 'dist');
    template = await fs.readFile(path.join(dist, 'client', 'index.html'), 'utf8').catch(() => { throw new Error('Client build missing. Run "npm run build" first.'); });
    ({ render } = await import(pathToFileURL(path.join(dist, 'server', 'entry-server.js')).href));
    app.get('/index.html', (_req, res) => res.redirect(301, '/'));
    app.use('/assets', express.static(path.join(dist, 'client', 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(path.join(dist, 'client'), { index: false, maxAge: '1h' }));
  } else {
    const { createServer } = await import('vite');
    vite = await createServer({ root: CLIENT, server: { middlewareMode: true }, appType: 'custom' });
    app.use(vite.middlewares);
  }

  router.get('*', wrap(async (req, res, next) => {
    try {
      const url = req.originalUrl;
      let pathname = req.path;
      if (pathname.length > 1 && pathname.endsWith('/')) {
        const q = url.indexOf('?');
        return res.redirect(301, pathname.replace(/\/+$/, '').replace(/^\/+/, '/') + (q > -1 ? url.slice(q) : ''));
      }
      const query = url.includes('?') ? url.slice(url.indexOf('?')) : '';
      // Follow saved redirects to their final target so visitors never get a chain.
      let target = pathname;
      const seen = new Set([pathname]);
      let loop = false;
      for (let hop = 0; hop < 5; hop += 1) {
        const hit = await Redirect.findOne({ from: target }).lean();
        if (!hit) break;
        if (seen.has(hit.to)) { loop = true; break; }
        seen.add(hit.to);
        target = hit.to;
      }
      if (!loop && target !== pathname) return res.redirect(301, target.includes('?') ? target : target + query);
      if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return res.status(404).type('text/plain').send('Not found');

      let html = template;
      let ssr = render;
      if (vite) {
        html = await vite.transformIndexHtml(url, await fs.readFile(path.join(CLIENT, 'index.html'), 'utf8'));
        html = html.replace(/<script(?![^>]*nonce=)/g, `<script nonce="${res.locals.nonce}"`);
        ({ render: ssr } = await vite.ssrLoadModule('/src/entry-server.jsx'));
      }
      const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
      if (!isAdmin && !pathname.startsWith('/@') && /[A-Z]/.test(pathname)) return res.redirect(301, pathname.toLowerCase().replace(/^\/+/, '/') + query);
      if (isAdmin) {
        res.set('X-Robots-Tag', 'noindex, nofollow');
        return res.send(html.replace('<!--head-->', '<title>JustScale Admin</title><meta name="robots" content="noindex,nofollow">').replace('<!--app-->', '').replace('<!--state-->', ''));
      }
      const global = await getGlobal();
      const page = await getPageData(pathname, req.query, global);
      // Round-trip through JSON so the server renders exactly what the browser will hydrate with.
      const state = JSON.parse(JSON.stringify({ global: publicGlobal(global), page, url: pathname + query }));
      const appHtml = ssr(url, state);
      const favicon = global.settings.favicon ? `<link rel="icon" href="${escapeHtml(global.settings.favicon)}">` : '<link rel="icon" href="/favicon.svg" type="image/svg+xml">';
      html = html.replace('lang="en"', `lang="${escapeHtml(page.head.lang)}"`)
        .replace('<!--head-->', () => `${favicon}\n${headHtml(page.head, res.locals.nonce)}${env.prod && !env.noindex && !res.get('X-Robots-Tag') ? trackingHtml(global.tracking, res.locals.nonce) : ''}`)
        .replace('<!--app-->', () => appHtml)
        .replace('<!--state-->', () => `<script nonce="${res.locals.nonce}">window.__STATE__=${json(state)}</script>`);
      res.status(page.status).set('Cache-Control', 'no-cache').type('html').send(html);
    } catch (e) {
      vite?.ssrFixStacktrace(e);
      next(e);
    }
  }));
  return router;
}
