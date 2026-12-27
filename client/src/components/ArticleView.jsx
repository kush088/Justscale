import { useState } from 'react';
import { Link2, Check } from 'lucide-react';
import { Breadcrumbs, Faqs, Img } from './ui.jsx';
import { SocialIcon } from './Icon.jsx';
import { formatDate } from '../utils/images.js';

/* Adds anchor ids to H2/H3 and returns the table of contents. Runs identically on server and client. */
function withToc(html = '') {
  const toc = [];
  const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    const text = inner.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
    const id = toc.some((t) => t.id === base) ? `${base}-${toc.length}` : base;
    toc.push({ id, text, level });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  return { html: out, toc };
}

export default function ArticleView({ item, shareUrl }) {
  const { html, toc } = withToc(item.content);
  const [copied, setCopied] = useState(false);
  const share = (base) => () => window.open(base + encodeURIComponent(shareUrl || window.location.href), '_blank', 'noopener,width=600,height=500');
  return (
    <article className="wrap pb-10 pt-32">
      <header className="mx-auto max-w-3xl">
        <Breadcrumbs items={[['Blog', '/blog'], [item.seo?.breadcrumbTitle || item.title]]} />
        {item.category && <span className="chip">{item.category.name}</span>}
        <h1 className="mt-4 text-3xl font-extrabold text-forest md:text-5xl">{item.title}</h1>
        <p className="mt-4 text-lg text-ink/70">{item.excerpt}</p>
        <p className="mt-4 text-sm text-ink/60">By {item.authorName} · Published <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time> · Updated <time dateTime={item.updatedAt}>{formatDate(item.updatedAt)}</time> · {item.readingTime || 1} min read</p>
      </header>
      {item.image && <Img src={item.image} alt={item.imageAlt || item.title} eager sizes="(min-width:1100px) 1050px, 100vw" className="mt-8 w-full rounded-3xl" />}
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          {toc.length > 0 && <nav aria-label="Table of contents" className="card !p-5"><p className="mb-3 font-display font-bold">On this page</p><ul className="space-y-2 text-sm">{toc.map((t) => <li key={t.id} className={t.level === '3' ? 'pl-4' : ''}><a href={`#${t.id}`} className="text-ink/70 hover:text-forest">{t.text}</a></li>)}</ul></nav>}
          <div className="mt-4 flex gap-2" aria-label="Share this article">
            {[['linkedin', 'https://www.linkedin.com/sharing/share-offsite/?url='], ['x', 'https://twitter.com/intent/tweet?url='], ['facebook', 'https://www.facebook.com/sharer/sharer.php?u=']].map(([n, b]) => <button key={n} onClick={share(b)} aria-label={`Share on ${n}`} className="rounded-full bg-mint p-2.5 text-forest hover:bg-brand"><SocialIcon name={n} /></button>)}
            <button aria-label="Copy link" className="rounded-full bg-mint p-2.5 text-forest hover:bg-brand" onClick={() => navigator.clipboard?.writeText(shareUrl || window.location.href).then(() => setCopied(true))}>{copied ? <Check size={18} /> : <Link2 size={18} />}</button>
          </div>
        </aside>
        <div className="max-w-3xl">
          <div className="prose-js" dangerouslySetInnerHTML={{ __html: html }} />
          {item.tags?.length > 0 && <p className="mt-8 flex flex-wrap gap-2">{item.tags.map((t) => <a key={t._id} href={`/blog?tag=${t.slug}`} className="chip">#{t.name}</a>)}</p>}
          <Faqs items={item.faqs} />
          <aside className="card mt-8 !bg-paper"><p className="text-xs uppercase text-ink/50">About the author</p><p className="mt-1 font-display text-lg font-bold">{item.authorName}</p>{item.authorBio && <p className="mt-1 text-sm text-ink/70">{item.authorBio}</p>}</aside>
        </div>
      </div>
    </article>
  );
}
