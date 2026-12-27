import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { siteOrigin } from '../services/site.js';
import { Admin } from '../models/index.js';
import { COOKIE, cookieOptions } from '../middleware/auth.js';
import { HttpError, str, wrap, logActivity } from '../utils/helpers.js';
import { loginSchema, email as emailRule, password as passwordRule } from '../validators/index.js';
import { sendMail, mailConfigured } from '../services/mail.js';

const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const view = (a) => ({ _id: a._id, name: a.name, email: a.email, role: a.role, lastLogin: a.lastLogin });
const issue = (res, a) => res.cookie(COOKIE, jwt.sign({ id: a._id, v: a.tokenVersion }, env.jwtSecret, { expiresIn: '8h' }), cookieOptions());
const DUMMY = bcrypt.hashSync('timing-equaliser', 12);

export const login = wrap(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const admin = await Admin.findOne({ email }).select('+password');
  const ok = await bcrypt.compare(password, admin?.password || DUMMY);
  if (!admin || !ok) throw new HttpError(401, 'Incorrect email or password');
  admin.lastLogin = new Date();
  await admin.save();
  issue(res, admin);
  res.json({ admin: view(admin) });
});

export const logout = wrap(async (req, res) => {
  await Admin.updateOne({ _id: req.admin._id }, { $inc: { tokenVersion: 1 } }); // revokes every issued token
  res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ message: 'Signed out' });
});

export const me = (req, res) => res.json({ admin: view(req.admin) });

export const updateProfile = wrap(async (req, res) => {
  const name = str(req.body.name).trim();
  if (name.length < 2) throw new HttpError(400, 'Enter your name');
  const email = emailRule.parse(req.body.email);
  if (email !== req.admin.email) {
    const current = await Admin.findById(req.admin._id).select('+password');
    if (!(await bcrypt.compare(str(req.body.currentPassword), current.password))) throw new HttpError(400, 'Enter your current password to change the email');
  }
  Object.assign(req.admin, { name, email });
  await req.admin.save();
  res.json({ admin: view(req.admin) });
});

export const changePassword = wrap(async (req, res) => {
  const next = passwordRule.parse(req.body.newPassword);
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await bcrypt.compare(str(req.body.currentPassword), admin.password))) throw new HttpError(400, 'Current password is incorrect');
  admin.password = await bcrypt.hash(next, 12);
  admin.tokenVersion += 1;
  await admin.save();
  issue(res, admin);
  res.json({ message: 'Password changed. Other sessions were signed out.' });
});

export const forgotPassword = wrap(async (req, res) => {
  const email = emailRule.parse(req.body.email);
  const admin = await Admin.findOne({ email });
  if (admin) {
    const token = crypto.randomBytes(32).toString('hex');
    admin.resetTokenHash = sha(token);
    admin.resetTokenExpires = new Date(Date.now() + 30 * 60000);
    await admin.save();
    const link = `${siteOrigin()}/admin/reset-password?token=${token}`;
    if (mailConfigured()) sendMail({ to: admin.email, subject: 'Reset your JustScale admin password', text: `Use this link within 30 minutes:\n${link}\n\nIf you did not ask for this, ignore this email.` }).catch((e) => console.error('Reset email failed:', e.message));
    else if (!env.prod) console.log(`[dev] Password reset link: ${link}`);
  }
  res.json({ message: 'If that email belongs to an admin, a reset link has been sent.' });
});

export const resetPassword = wrap(async (req, res) => {
  const next = passwordRule.parse(req.body.password);
  const admin = await Admin.findOne({ resetTokenHash: sha(str(req.body.token)), resetTokenExpires: { $gt: new Date() } });
  if (!admin) throw new HttpError(400, 'This reset link is invalid or has expired');
  admin.password = await bcrypt.hash(next, 12);
  admin.resetTokenHash = undefined;
  admin.resetTokenExpires = undefined;
  admin.tokenVersion += 1;
  await admin.save();
  res.json({ message: 'Password updated. You can sign in now.' });
});

// Team members (superadmin only). There is deliberately no public registration.
export const listAdmins = wrap(async (_req, res) => res.json({ items: (await Admin.find().sort('createdAt')).map(view) }));
export const createAdmin = wrap(async (req, res) => {
  const name = str(req.body.name).trim();
  const email = emailRule.parse(req.body.email);
  const password = await bcrypt.hash(passwordRule.parse(req.body.password), 12);
  const role = req.body.role === 'superadmin' ? 'superadmin' : 'editor';
  const admin = await Admin.create({ name, email, password, role });
  logActivity(req, 'created', 'admin user', email);
  res.status(201).json({ admin: view(admin) });
});
export const deleteAdmin = wrap(async (req, res) => {
  if (String(req.admin._id) === req.params.id) throw new HttpError(400, 'You cannot delete your own account');
  await Admin.findByIdAndDelete(req.params.id);
  logActivity(req, 'deleted', 'admin user', req.params.id);
  res.json({ message: 'Admin removed' });
});
