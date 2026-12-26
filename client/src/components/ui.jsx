import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { imageProps } from '../utils/images.js';

/* Content is visible by default (good for crawlers and no-JS); only below-the-fold blocks animate in. */
export function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver || el.getBoundingClientRect().top < window.innerHeight) return undefined;
    el.classList.add('reveal');
    el.style.transitionDelay = `${delay}ms`;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return <div ref={ref} className={className}>{children}</div>;
}

/* Internal links use the router; external ones are plain anchors. */
export function SmartLink({ to = '/', children, ...rest }) {
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a href={to} rel="noopener noreferrer" target="_blank" {...rest}>{children}</a>;
  if (!to.startsWith('/') || to.startsWith('//')) return <a href="#" {...rest}>{children}</a>;
  return <Link to={to} {...rest}>{children}</Link>;
}

export const Img = ({ src, alt = '', sizes, className = '', eager }) => (src
  ? <img {...imageProps(src, sizes)} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  : <div className={`bg-gradient-to-br from-mint to-brand/60 ${className}`} aria-hidden="true" />);

export const Heading = ({ title, intro, center = true }) => (
  <Reveal className={`mb-12 ${center ? 'mx-auto max-w-2xl text-center' : ''}`}>
    <h2 className="text-3xl font-extrabold md:text-4xl">{title}</h2>
    {intro && <p className="mt-4 text-ink/70">{intro}</p>}
  </Reveal>
);

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-ink/60">
        <li><Link to="/" className="hover:text-forest">Home</Link></li>
        {items.map(([label, to]) => (
          <li key={label} className="flex items-center gap-1"><ChevronRight size={14} />{to ? <Link to={to} className="hover:text-forest">{label}</Link> : <span aria-current="page" className="text-forest">{label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export const PageHero = ({ title, intro, crumbs, children }) => (
  <section className="bg-gradient-to-b from-mint to-paper pb-16 pt-32">
    <div className="wrap">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <h1 className="max-w-3xl text-4xl font-extrabold text-forest md:text-5xl">{title}</h1>
      {intro && <p className="mt-5 max-w-2xl text-lg text-ink/70">{intro}</p>}
      {children}
    </div>
  </section>
);

export function Faqs({ items, title = 'Frequently asked questions' }) {
  if (!items?.length) return null;
  return (
    <section className="py-16">
      <div className="wrap max-w-3xl">
        <Heading title={title} />
        <div className="space-y-3">
          {items.map((f) => (
            <details key={f.question} className="card group !p-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5"><h3 className="font-semibold">{f.question}</h3><ChevronDown className="shrink-0 transition group-open:rotate-180" size={18} /></summary>
              <p className="px-5 pb-5 text-ink/70">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta({ data }) {
  if (!data?.heading) return null;
  return (
    <section className="py-16">
      <div className="wrap">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-forest px-6 py-16 text-center text-white">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
          <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-brand/15 blur-3xl" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold md:text-4xl">{data.heading}</h2>
            <p className="mx-auto mt-4 max-w-xl text-mint/80">{data.description}</p>
            <SmartLink to={data.buttonUrl} className="btn-brand mt-8">{data.buttonLabel} <ArrowRight size={16} /></SmartLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
