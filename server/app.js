import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import crypto from 'crypto';
import { env } from './config/env.js';
import api from './routes/api.js';
import seoRoutes from './routes/seo.js';
import { renderRouter } from './routes/render.js';
import { UPLOAD_DIR } from './services/media.js';
import { errorHandler } from './middleware/error.js';
import { siteOrigin, isLocalUrl } from './services/site.js';

export async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  if (env.prod) {
    const home = siteOrigin();
    const { host: homeHost } = new URL(home);
    // One address only: http -> https and www -> bare domain (or the reverse) in a single hop.
    app.use((req, res, next) => {
      const host = (req.hostname || '').toLowerCase();
      if (isLocalUrl(`http://${host}`) || req.path === '/api/health') return next();
      const insecure = home.startsWith('https://') && req.get('x-forwarded-proto')?.split(',')[0] === 'http';
      const otherHost = host === `www.${homeHost}` || `www.${host}` === homeHost;
      if ((insecure || otherHost) && ['GET', 'HEAD'].includes(req.method)) return res.redirect(301, home + req.originalUrl);
      return next();
    });
    // Preview and staging copies must not compete with the real site in search results.
    app.use((req, res, next) => {
      if (env.noindex || /\.(hostingersite\.com|onrender\.com)$/i.test(req.hostname || '')) res.set('X-Robots-Tag', 'noindex, nofollow');
      next();
    });
  }
  app.use((_req, res, next) => { res.locals.nonce = crypto.randomBytes(16).toString('base64'); next(); });
  app.use(helmet({
    contentSecurityPolicy: env.prod ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", (_req, res) => `'nonce-${res.locals.nonce}'`, 'https://www.googletagmanager.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'", 'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'],
        frameSrc: ["'self'", 'https://www.googletagmanager.com'],
        upgradeInsecureRequests: env.siteUrl.startsWith('https://') ? [] : null,
      },
    } : false,
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }));
  app.use(compression());
  if (env.corsOrigin) app.use('/api', cors({ origin: env.corsOrigin.split(','), credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true, fallthrough: false }));
  app.use('/api', api);
  app.use(seoRoutes);
  app.use(await renderRouter(app));
  app.use(errorHandler);
  return app;
}
