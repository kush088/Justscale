// One place that decides the public address of the site, and how phone numbers are written.
import { env } from '../config/env.js';

export const PRODUCTION_DOMAIN = 'https://justscale.in';
export const isLocalUrl = (u = '') => /^https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/i.test(u);
const trim = (u = '') => String(u).trim().replace(/\/+$/, '');

/* In production a localhost address must never reach canonicals, sitemaps or emails,
   even if it was saved in the database or SITE_URL is missing. */
export function siteOrigin(seoSettings) {
  const candidates = [seoSettings?.canonicalDomain, env.siteUrl].map(trim).filter(Boolean);
  if (!env.prod) return candidates[0];
  return candidates.find((u) => !isLocalUrl(u)) || PRODUCTION_DOMAIN;
}

/* Adds India's country code to a bare 10-digit mobile number. Other formats are left alone. */
export function phoneDigits(value) {
  const raw = String(value || '').trim();
  const d = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return d;
  if (/^0?[6-9]\d{9}$/.test(d)) return `91${d.slice(-10)}`;
  return d;
}
