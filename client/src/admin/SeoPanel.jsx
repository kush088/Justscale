import { useEffect, useState } from 'react';
import { analyze } from '../utils/analyzer.js';
import { Field } from './fields.jsx';
import api from '../services/api.js';

const FIELDS = [
  { name: 'title', label: 'SEO title' }, { name: 'description', label: 'Meta description', type: 'textarea' },
  { name: 'focusKeyword', label: 'Focus keyword', half: true }, { name: 'keywords', label: 'Secondary keywords', help: 'For your planning. Not published on the page.', half: true },
  { name: 'canonical', label: 'Canonical URL', help: 'Leave empty to use this page’s own URL.' },
  { name: 'breadcrumbTitle', label: 'Breadcrumb title', help: 'Short name shown in breadcrumbs. Leave empty to use the page title.', half: true },
  { name: 'imageAlt', label: 'Image alt text', half: true },
  { name: 'ogTitle', label: 'Open Graph title', half: true }, { name: 'ogDescription', label: 'Open Graph description', half: true },
  { name: 'ogImage', label: 'Open Graph / social image', type: 'image' },
  { name: 'twitterCard', label: 'X card type', type: 'select', options: ['summary_large_image', 'summary'], half: true },
  { name: 'twitterTitle', label: 'X title', half: true }, { name: 'twitterDescription', label: 'X description', half: true },
  { name: 'twitterImage', label: 'X image', type: 'image' },
  { name: 'noindex', label: 'Indexing', type: 'checkbox', hint: 'Hide from search engines (noindex)', half: true },
  { name: 'nofollow', label: 'Links', type: 'checkbox', hint: 'Do not follow links (nofollow)', half: true },
  { name: 'schemaEnabled', label: 'Structured data', type: 'checkbox', hint: 'Output JSON-LD for this page' },
];
const LIMITS = { title: [30, 60], description: [120, 160] };
function Counter({ value = '', range: [min, max] }) {
  const n = value.length;
  return <p className={`mt-1 text-xs ${n >= min && n <= max ? 'text-green-700' : 'text-orange-600'}`} aria-live="polite">{n} characters (aim for {min}–{max})</p>;
}
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export default function SeoPanel({ seo = {}, onChange, path, fallbackTitle = '', fallbackDescription = '', html, image, imageAlt, id, minWords, publishedAt, updatedAt }) {
  const [mobile, setMobile] = useState(false);
  const [duplicates, setDup] = useState({});
  const [targets, setTargets] = useState([]);
  useEffect(() => { api.get('/seo/link-targets').then((r) => setTargets(r.data.items)).catch(() => {}); }, []);
  const title = seo.title || (fallbackTitle ? `${fallbackTitle} | JustScale` : '');
  const description = seo.description || fallbackDescription;
  useEffect(() => {
    const t = setTimeout(() => api.get('/seo/check-duplicate', { params: { title: seo.title, description: seo.description, id } }).then((r) => setDup(r.data)).catch(() => {}), 500);
    return () => clearTimeout(t);
  }, [seo.title, seo.description, id]);
  const result = analyze({ seoTitle: title, description, keyword: seo.focusKeyword, slug: path, html, hasImage: !!image, imageAlt: imageAlt || seo.imageAlt, duplicates, minWords });
  const url = seo.canonical && /^https?:/.test(seo.canonical) ? seo.canonical : `${window.location.origin}${seo.canonical || path}`;
  const social = seo.ogImage || image;
  const blockers = result.checks.filter((c) => c.level === 'bad');
  const readiness = seo.noindex ? 'Hidden from search (noindex)' : !title || !description || (duplicates.title?.length) ? 'Not ready: fix the title or description first' : blockers.length ? `Can publish, ${blockers.length} item(s) to improve` : 'Ready';
  // Pages worth linking to: not this page, not already linked, ranked by how many of their words this text mentions.
  const text = String(html || '').replace(/<[^>]*>/g, ' ').toLowerCase();
  const suggestions = targets
    .filter((t) => t.url !== path && !String(html || '').includes(`href="${t.url}"`))
    .map((t) => ({ ...t, hits: `${t.title} ${t.keyword}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !['and', 'the', 'for'].includes(w) && text.includes(w)).length }))
    .filter((t) => t.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, 5);
  const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : 'not yet');
  const colour = { good: 'bg-green-600', warn: 'bg-orange-500', bad: 'bg-red-600' };
  const names = { good: 'Good', warn: 'Needs improvement', bad: 'Critical' };

  return (
    <section className="acard mt-5">
      <h2 className="mb-1 text-lg font-bold">Search engine optimisation</h2>
      <p className="mb-4 text-sm"><b>SEO readiness:</b> {readiness}{(publishedAt || updatedAt) && <span className="block text-xs text-ink/60">Published: {day(publishedAt)} · Last updated: {day(updatedAt)}</span>}</p>
      <div className="grid gap-4 md:grid-cols-2">{FIELDS.map((f) => (
        <div key={f.name} className={f.half ? '' : 'md:col-span-2'}>
          <Field field={{ ...f, half: true }} value={f.name === 'schemaEnabled' ? seo.schemaEnabled !== false : seo[f.name]} onChange={(v) => onChange({ ...seo, [f.name]: v })} />
          {LIMITS[f.name] && <Counter value={seo[f.name]} range={LIMITS[f.name]} />}
        </div>
      ))}</div>
      {suggestions.length > 0 && <div className="mt-6"><h3 className="font-bold">Internal linking suggestions</h3><ul className="mt-2 space-y-1 text-sm">{suggestions.map((t) => <li key={t.url}>{t.title} <code className="rounded bg-mint px-1">{t.url}</code></li>)}</ul></div>}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-2"><h3 className="font-bold">Google preview</h3>{['Desktop', 'Mobile'].map((m) => <button type="button" key={m} className={mobile === (m === 'Mobile') ? 'abtn-dark !py-1' : 'abtn-light !py-1'} onClick={() => setMobile(m === 'Mobile')}>{m}</button>)}</div>
          <div className={`rounded-xl border p-4 font-[arial] ${mobile ? 'max-w-[360px]' : 'max-w-[600px]'}`}>
            <p className="truncate text-xs text-[#202124]">{url}</p>
            <p className="mt-1 text-xl leading-6 text-[#1a0dab]">{clip(title || 'Untitled', mobile ? 70 : 60)}</p>
            <p className="mt-1 text-sm text-[#4d5156]">{clip(description || 'No description set.', mobile ? 120 : 160)}</p>
          </div>
          <h3 className="mb-2 mt-6 font-bold">Social previews</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {['Facebook', 'LinkedIn', 'X'].map((n) => {
              const x = n === 'X';
              const img = (x && seo.twitterImage) || social;
              return (
                <figure key={n}>
                  <div className={`overflow-hidden border ${x ? 'rounded-2xl' : 'rounded-md'}`}>
                    {img ? <img src={img} alt="" className="aspect-[1.91/1] w-full object-cover" /> : <div className="grid aspect-[1.91/1] place-items-center bg-mint text-xs">No image</div>}
                    <div className={`p-2 text-xs ${n === 'Facebook' ? 'bg-gray-100' : ''}`}>
                      <p className="truncate uppercase text-gray-500">{new URL(url, window.location.origin).host}</p>
                      <p className="line-clamp-2 font-semibold">{(x && seo.twitterTitle) || seo.ogTitle || title}</p>
                      {n !== 'LinkedIn' && <p className="line-clamp-2 text-gray-600">{(x && seo.twitterDescription) || seo.ogDescription || description}</p>}
                    </div>
                  </div>
                  <figcaption className="mt-1 text-center text-xs text-ink/50">{n}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
        <div>
          <h3 className="font-bold">SEO score: <span className={result.score >= 75 ? 'text-green-700' : result.score >= 50 ? 'text-orange-600' : 'text-red-700'}>{result.score}/100</span></h3>
          <p className="mb-3 text-xs text-ink/60">An internal content checklist, not a Google ranking score.</p>
          <ul className="space-y-2">{result.checks.map((c) => <li key={c.label} className="flex gap-2 text-sm"><span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${colour[c.level]}`} title={names[c.level]} /><span><b>{c.label}</b> <span className="sr-only">({names[c.level]})</span><span className="block text-xs text-ink/60">{c.advice}</span></span></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
