export function applyHead(head) {
  if (!head) return;
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  const add = (tag, attrs, text) => {
    const el = document.createElement(tag);
    el.setAttribute('data-seo', '');
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (text) el.textContent = text;
    document.head.appendChild(el);
  };
  document.title = head.title;
  head.meta.forEach((m) => add('meta', m));
  head.links.forEach((l) => add('link', l));
  if (head.jsonld) add('script', { type: 'application/ld+json' }, JSON.stringify(head.jsonld));
  document.documentElement.lang = head.lang;
}
