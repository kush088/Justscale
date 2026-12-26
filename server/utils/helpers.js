import sanitizeHtml from 'sanitize-html';
import { ActivityLog } from '../models/index.js';

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const str = (v) => (typeof v === 'string' ? v : '');
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const escapeHtml = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const cleanHtml = (html = '') => sanitizeHtml(html, {
  allowedTags: ['h2', 'h3', 'h4', 'p', 'a', 'ul', 'ol', 'li', 'strong', 'em', 's', 'u', 'blockquote', 'code', 'pre', 'br', 'hr', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'colgroup', 'col'],
  allowedAttributes: {
    a: ['href', 'target', 'rel', 'title'], img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'], code: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  // The page title is the only H1; demote any pasted H1.
  transformTags: {
    h1: 'h2',
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy' } }),
  },
});

export const logActivity = (req, action, entity, label) =>
  ActivityLog.create({ admin: req.admin?._id, adminName: req.admin?.name, action, entity, label }).catch(() => {});
