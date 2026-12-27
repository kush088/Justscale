import { Router } from 'express';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/auth.js';
import * as leads from '../controllers/leads.js';
import * as admin from '../controllers/admin.js';
import * as pub from '../controllers/public.js';
import { contentRouter } from '../controllers/content.js';
import { requireAuth, requireRole, csrfGuard } from '../middleware/auth.js';
import { apiNotFound } from '../middleware/error.js';

const limit = (max, minutes) => rateLimit({ windowMs: minutes * 60000, max, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Please try again later.' } });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 10 } });
const boss = [requireAuth, requireRole('superadmin')];

const api = Router();
api.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
api.use(csrfGuard);
api.get('/health', (_req, res) => res.json({ ok: true }));

api.post('/auth/login', limit(10, 15), auth.login);
api.post('/auth/forgot-password', limit(5, 30), auth.forgotPassword);
api.post('/auth/reset-password', limit(10, 30), auth.resetPassword);
api.post('/auth/logout', requireAuth, auth.logout);
api.get('/auth/me', requireAuth, auth.me);
api.put('/auth/profile', requireAuth, auth.updateProfile);
api.put('/auth/password', requireAuth, limit(10, 30), auth.changePassword);
api.get('/admins', boss, auth.listAdmins);
api.post('/admins', boss, auth.createAdmin);
api.delete('/admins/:id', boss, auth.deleteAdmin);

api.get('/public/global', pub.global);
api.get('/public/page', pub.page);

for (const [base, type] of [['/contact', 'contact'], ['/audit-requests', 'audit']]) {
  api.post(base, limit(8, 15), leads.submit(type));
  api.get(base, boss, leads.list(type));
  api.get(`${base}/export`, boss, leads.exportCsv(type));
  api.get(`${base}/:id`, boss, leads.get(type));
  api.patch(`${base}/:id`, boss, leads.update(type));
  api.delete(`${base}/:id`, boss, leads.remove(type));
}

api.get('/media', requireAuth, admin.listMedia);
api.post('/media', requireAuth, upload.array('files', 10), admin.uploadMedia);
api.patch('/media/:id', requireAuth, admin.updateMedia);
api.delete('/media/:id', requireAuth, admin.deleteMedia);

for (const name of ['settings', 'seo', 'navigation']) {
  api.get(`/${name}`, requireAuth, admin.getSingle(name));
  api.put(`/${name}`, boss, admin.saveSingle(name));
}
api.get('/seo/check-duplicate', requireAuth, admin.duplicateMeta);
api.get('/seo/health', requireAuth, admin.seoHealth);
api.get('/seo/link-targets', requireAuth, admin.seoLinks);
api.get('/pages', requireAuth, admin.listPages);
api.get('/pages/:key', requireAuth, admin.getPage);
api.put('/pages/:key', requireAuth, admin.savePage);
api.get('/dashboard', requireAuth, admin.stats);
api.get('/dashboard/search', requireAuth, admin.search);
api.get('/analytics', boss, admin.analytics);
api.get('/integrations', requireAuth, admin.integrations);

// Redirect management affects the whole site, so it is superadmin only.
api.use('/redirects', boss);
api.use(contentRouter());
api.use(apiNotFound);
export default api;
