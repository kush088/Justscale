import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import Icon from './Icon.jsx';
import { Img, Reveal } from './ui.jsx';
import { formatDate } from '../utils/images.js';

export const ServiceGrid = ({ items }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((s, i) => (
      <Reveal key={s._id} delay={(i % 3) * 80}>
        <article className="card lift group flex h-full flex-col">
          <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest transition group-hover:bg-forest group-hover:text-brand"><Icon name={s.icon} size={22} /></span>
          <h3 className="text-lg font-bold">{s.title}</h3>
          <p className="mt-2 flex-1 text-sm text-ink/70">{s.shortDescription}</p>
          <Link to={`/services/${s.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">Learn More <span className="sr-only">about {s.title}</span><ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>
        </article>
      </Reveal>
    ))}
  </div>
);

export const ProjectGrid = ({ items }) => (
  <div className="grid gap-6 md:grid-cols-2">
    {items.map((p) => (
      <Reveal key={p._id}>
        <article className="card lift flex h-full flex-col overflow-hidden !p-0">
          <Img src={p.image} alt={p.seo?.imageAlt || p.title} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/10] w-full object-cover" />
          <div className="flex flex-1 flex-col p-6">
            <div className="flex flex-wrap gap-2">{[p.industry, p.serviceCategory].filter(Boolean).map((t) => <span key={t} className="chip">{t}</span>)}</div>
            <h3 className="mt-3 text-xl font-bold">{p.title}</h3>
            <p className="mt-2 flex-1 text-sm text-ink/70">{p.shortDescription}</p>
            {p.afterMetrics?.length > 0 && (
              <dl className="mt-4 flex flex-wrap gap-6">{p.afterMetrics.slice(0, 3).map((m) => <div key={m.label} className="flex flex-col-reverse"><dt className="text-xs text-ink/60">{m.label}</dt><dd className="font-display text-xl font-bold text-forest">{m.value}</dd></div>)}</dl>
            )}
            <Link to={`/projects/${p.slug}`} className="btn-light mt-5 self-start">View Case Study</Link>
          </div>
        </article>
      </Reveal>
    ))}
  </div>
);

export const PostGrid = ({ items }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((p) => (
      <article key={p._id} className="card lift flex flex-col overflow-hidden !p-0">
        <Img src={p.image} alt={p.imageAlt || p.title} sizes="(min-width:1024px) 33vw, 100vw" className="aspect-[16/9] w-full object-cover" />
        <div className="flex flex-1 flex-col p-6">
          {p.category && <span className="chip self-start">{p.category.name}</span>}
          <h3 className="mt-3 text-lg font-bold"><Link to={`/blog/${p.slug}`} className="hover:text-forest">{p.title}</Link></h3>
          <p className="mt-2 flex-1 text-sm text-ink/70">{p.excerpt}</p>
          <p className="mt-4 text-xs text-ink/60">{p.authorName} · <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time> · {p.readingTime} min read</p>
          <Link to={`/blog/${p.slug}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">Read Article <span className="sr-only">: {p.title}</span><ArrowRight size={15} /></Link>
        </div>
      </article>
    ))}
  </div>
);

export const Testimonials = ({ items }) => (
  <div className="grid gap-5 md:grid-cols-3">
    {items.map((t) => (
      <figure key={t._id} className="card">
        {t.rating && <div className="mb-3 flex gap-0.5 text-forest" role="img" aria-label={`${t.rating} out of 5 stars`}>{Array.from({ length: t.rating }, (_, i) => <Star key={i} size={16} fill="currentColor" />)}</div>}
        <blockquote className="text-ink/80">“{t.text}”</blockquote>
        <figcaption className="mt-5 flex items-center gap-3">
          {t.image && <Img src={t.image} alt={t.clientName} sizes="48px" className="h-11 w-11 rounded-full object-cover" />}
          <span><strong className="block text-sm">{t.clientName}</strong><span className="text-xs text-ink/60">{[t.designation, t.company].filter(Boolean).join(', ')}</span></span>
        </figcaption>
      </figure>
    ))}
  </div>
);
