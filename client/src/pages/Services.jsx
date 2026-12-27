import { CheckCircle2 } from 'lucide-react';
import { ServiceGrid } from '../components/Cards.jsx';
import { Cta, Faqs, Img, PageHero, SmartLink } from '../components/ui.jsx';

export function services({ data }) {
  return (
    <>
      <PageHero title={data.page.heading} intro={data.page.description} crumbs={[['Services']]} />
      <div className="wrap py-16"><h2 className="sr-only">All services</h2>{data.services.length ? <ServiceGrid items={data.services} /> : <p className="text-center text-ink/70">Services will appear here soon.</p>}</div>
      <Faqs items={data.page.faqs} />
      <Cta data={data.cta} />
    </>
  );
}

export function service({ data }) {
  const s = data.item;
  const list = (title, items) => items?.length > 0 && (
    <section className="card"><h2 className="text-xl font-bold">{title}</h2><ul className="mt-4 space-y-3">{items.map((x) => <li key={x} className="flex gap-3 text-sm"><CheckCircle2 size={18} className="shrink-0 text-forest" />{x}</li>)}</ul></section>
  );
  return (
    <>
      <PageHero title={s.title} intro={s.shortDescription} crumbs={[['Services', '/services'], [s.seo?.breadcrumbTitle || s.title]]}>
        <SmartLink to="/free-seo-audit" className="btn-dark mt-8">Get a Free SEO Audit</SmartLink>
      </PageHero>
      <article className="wrap max-w-4xl py-14">
        {s.image && <Img src={s.image} alt={s.seo?.imageAlt || s.title} eager className="mb-8 w-full rounded-3xl object-cover" sizes="(min-width:900px) 860px, 100vw" />}
        <h2 className="text-2xl font-bold">What is {s.title}?</h2>
        <div className="prose-js" dangerouslySetInnerHTML={{ __html: s.description || '' }} />
        <div className="mt-8 grid gap-5 md:grid-cols-2">{list('Benefits', s.benefits)}{list('Deliverables', s.deliverables)}</div>
        {s.process?.length > 0 && <section className="mt-14"><h2 className="mb-6 text-2xl font-bold">How it works</h2><ol className="space-y-4">{s.process.map((p, i) => <li key={p.title} className="card flex gap-4"><span className="font-display text-xl font-extrabold text-forest/80">{String(i + 1).padStart(2, '0')}</span><div><h3 className="font-bold">{p.title}</h3><p className="text-sm text-ink/70">{p.description}</p></div></li>)}</ol></section>}
        <p className="mt-10 text-xs text-ink/70">Last updated <time dateTime={s.updatedAt}>{new Date(s.updatedAt).toISOString().slice(0, 10)}</time></p>
      </article>
      <Faqs items={s.faqs} />
      {data.related.length > 0 && <section className="wrap py-10"><h2 className="mb-6 text-2xl font-bold">Related services</h2><ServiceGrid items={data.related} /></section>}
      <Cta data={data.cta} />
    </>
  );
}
