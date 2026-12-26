/* Internal content checklist. It is NOT a Google ranking score. */
const textOf = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const syllables = (w) => Math.max(1, (w.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) || []).length);

export function analyze({ seoTitle = '', description = '', keyword = '', slug = '', html = '', hasImage, imageAlt = '', duplicates = {}, minWords = 300 }) {
  const checks = [];
  const add = (label, level, advice, weight = 1) => checks.push({ label, level, advice, weight });
  const text = textOf(html);
  const words = text.split(' ').filter(Boolean);
  const kw = keyword.trim().toLowerCase();
  const has = (s) => s.toLowerCase().includes(kw);

  const t = seoTitle.length;
  add('SEO title length', t >= 30 && t <= 60 ? 'good' : t && t <= 70 ? 'warn' : 'bad', t ? `${t} characters. Aim for 30–60.` : 'Add an SEO title.', 2);
  const d = description.length;
  add('Meta description length', d >= 120 && d <= 160 ? 'good' : d >= 70 && d <= 180 ? 'warn' : 'bad', d ? `${d} characters. Aim for 120–160.` : 'Add a meta description.', 2);
  add('Missing metadata', t && d && kw ? 'good' : t && d ? 'warn' : 'bad', t && d && kw ? 'Title, description and focus keyword are set.' : 'Set the SEO title, meta description and focus keyword.');

  if (!kw) add('Focus keyword', 'bad', 'Choose one focus keyword to unlock the keyword checks.', 4);
  else {
    const count = text.toLowerCase().split(kw).length - 1;
    const density = words.length ? (count * kw.split(/\s+/).length * 100) / words.length : 0;
    add('Focus keyword usage', count && density <= 3 ? 'good' : count ? 'warn' : 'bad', count ? `Used ${count} time(s), ${density.toFixed(1)}%.${density > 3 ? ' This reads as repetitive.' : ''}` : 'Mention the keyword naturally in the content.', 2);
    add('Keyword in title', has(seoTitle) ? 'good' : 'bad', has(seoTitle) ? 'Found in the title.' : 'Include the keyword in the SEO title.', 2);
    add('Keyword in URL', slug.includes(kw.replace(/[^a-z0-9]+/g, '-')) ? 'good' : 'warn', 'A short URL containing the keyword helps readers. Do not change published URLs just for this.');
    const headings = [...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].map((m) => textOf(m[1]));
    add('Keyword in headings', headings.some(has) ? 'good' : 'warn', headings.some(has) ? 'Found in a subheading.' : 'Use the keyword in one H2 or H3 where natural.');
  }
  const levels = [...html.matchAll(/<h([1-4])/g)].map((m) => Number(m[1]));
  const skipped = levels.some((l, i) => l - (levels[i - 1] || 1) > 1);
  add('Heading structure', levels.length && !skipped && !levels.includes(1) ? 'good' : words.length < 150 || levels.length ? 'warn' : 'bad', !levels.length ? 'Break content up with H2 subheadings.' : skipped ? 'Do not skip heading levels (H2 then H3).' : 'The page title is the H1; subheadings follow a logical order.');
  add('Content length', words.length >= minWords ? 'good' : words.length >= minWords / 2 ? 'warn' : 'bad', `${words.length} words. Aim for at least ${minWords} useful words.`, 2);

  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  const missing = imgs.filter((i) => !/alt="[^"]+"/.test(i)).length + (hasImage && !imageAlt ? 1 : 0);
  add('Image alt attributes', missing ? 'bad' : 'good', missing ? `${missing} image(s) need alt text.` : 'All images have alt text, or there are none.');
  const hrefs = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const internal = hrefs.filter((h) => h.startsWith('/')).length;
  add('Internal links', internal ? 'good' : 'warn', internal ? `${internal} internal link(s).` : 'Link to a related page on your site.');
  const external = hrefs.filter((h) => /^https?:/.test(h)).length;
  add('External links', external ? 'good' : 'warn', external ? `${external} external link(s).` : 'Consider citing a trustworthy source.');
  const dup = [...new Set([...(duplicates.title || []), ...(duplicates.description || [])])];
  add('Duplicate metadata', dup.length ? 'bad' : 'good', dup.length ? `Also used on: ${dup.join(', ')}` : 'No duplicates found.', 2);

  if (words.length >= 50) {
    const sentences = Math.max(1, (html.replace(/<\/(p|li|h[2-4])>/g, '. ').replace(/<[^>]*>/g, ' ').match(/[^.!?]+[.!?]+/g) || []).filter((s) => /\w/.test(s)).length);
    const flesch = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (words.reduce((n, w) => n + syllables(w), 0) / words.length);
    add('Readability', flesch >= 55 ? 'good' : flesch >= 35 ? 'warn' : 'bad', `Reading ease ${Math.round(flesch)} (English estimate). Shorter sentences and simpler words help.`);
  } else add('Readability', 'warn', 'Add more content to measure readability.');

  const total = checks.reduce((n, c) => n + c.weight, 0);
  const score = Math.round((checks.reduce((n, c) => n + c.weight * ({ good: 1, warn: 0.5, bad: 0 }[c.level]), 0) / total) * 100);
  return { score, checks };
}
