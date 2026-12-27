/* Conversion events for GA4 / Google Tag Manager. Never send names, emails, phone numbers or messages. */
export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
  else window.dataLayer?.push({ event, ...params });
}

const RULES = [
  [(h) => h.startsWith('tel:'), 'phone_click'],
  [(h) => h.startsWith('mailto:'), 'email_click'],
  [(h) => /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h), 'whatsapp_click'],
  [(h) => h === '/free-seo-audit', 'consultation_click'],
];

export function trackClicks() {
  document.addEventListener('click', (e) => {
    const href = e.target.closest?.('a[href]')?.getAttribute('href');
    if (!href || window.location.pathname.startsWith('/admin')) return;
    const rule = RULES.find(([test]) => test(href));
    if (rule) track(rule[1], { page_path: window.location.pathname });
  });
}
