import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { HttpError, wrap } from '../utils/helpers.js';

export const COOKIE = 'js_session';
export const cookieOptions = () => ({ httpOnly: true, secure: env.prod, sameSite: 'lax', path: '/', maxAge: 8 * 3600 * 1000 });

export const requireAuth = wrap(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE];
  if (!token) throw new HttpError(401, 'Please sign in');
  let payload;
  try { payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }); }
  catch { throw new HttpError(401, 'Your session has expired. Please sign in again.'); }
  const admin = await Admin.findById(payload.id);
  if (!admin || admin.tokenVersion !== payload.v) throw new HttpError(401, 'Your session has ended. Please sign in again.');
  req.admin = admin;
  next();
});

export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.admin?.role) ? next() : next(new HttpError(403, 'You do not have permission to do this'));

// Cross-site forms cannot set custom headers, so this blocks CSRF on state-changing requests.
export const csrfGuard = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.get('x-requested-with') === 'justscale') return next();
  next(new HttpError(403, 'Invalid request origin'));
};
