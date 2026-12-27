/* Adds India's country code to a bare 10-digit mobile number (kept in step with server/services/site.js). */
export function phoneDigits(value) {
  const raw = String(value || '').trim();
  const d = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return d;
  if (/^0?[6-9]\d{9}$/.test(d)) return `91${d.slice(-10)}`;
  return d;
}
export const telUrl = (n) => `tel:+${phoneDigits(n)}`;
export const whatsappUrl = (n) => `https://wa.me/${phoneDigits(n)}`;
