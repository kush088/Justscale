import { useState } from 'react';
import { ProjectGrid, Testimonials } from '../components/Cards.jsx';
import { Cta, Img, PageHero } from '../components/ui.jsx';

export function projects({ data }) {
  const [cat, setCat] = useState('');
  const cats = [...new Map(data.projects.filter((p) => p.category).map((p) => [p.category.slug, p.category.name]))];
  const shown = cat ? data.projects.filter((p) => p.category?.slug === cat) : data.projects;
  return (
    <>
      <PageHero title={data.page.heading} intro={data.page.description} crumbs={[['Projects']]} />
      <div className="wrap py-14">
        <h2 className="sr-only">All case studies</h2>
        {cats.length > 0 && <div className="mb-8 flex flex-wrap gap-2">{[['', 'All'], ...cats].map(([slug, name]) => <button key={slug} onClick={() => setCat(slug)} aria-pressed={cat === slug} className={cat === slug ? 'btn-dark !py-2' : 'btn-light !py-2'}>{name}</button>)}</div>}
        {shown.length ? <ProjectGrid items={shown} /> : <div className="card mx-auto max-w-xl text-center"><h2 className="text-xl font-bold">Case studies are on the way</h2><p className="mt-2 text-ink/70">Only real, approved work is published here.</p></div>}
      </div>
      <Cta data={data.cta} />
    </>
  );
}

const Block = ({ title, html }) => (html ? <section><h2 className="text-2xl font-bold">{title}</h2><div className="prose-js" dangerouslySetInnerHTML={{ __html: html }} /></section> : null);
const List = ({ title, items }) => (items?.length ? <section><h2 className="mb-4 text-2xl font-bold">{title}</h2><ul className="flex flex-wrap gap-2">{items.map((x) => <li key={x} className="chip !py-2 !text-sm">{x}</li>)}</ul></section> : null);

export function project({ data }) {
  const p = data.item;
  const labels = [...new Set([...(p.beforeMetrics || []), ...(p.afterMetrics || [])].map((m) => m.label))];
  const value = (list, label) => list?.find((m) => m.label === label)?.value || '—';
  return (
    <>
      <PageHero title={p.title} intro={p.shortDescription} crumbs={[['Projects', '/projects'], [p.seo?.breadcrumbTitle || p.title]]}>
        <dl className="mt-8 flex flex-wrap gap-8">{[['Client', p.clientName], ['Industry', p.industry], ['Service', p.serviceCategory], ['Duration', p.duration]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs uppercase text-ink/50">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      </PageHero>
      <article className="wrap max-w-4xl space-y-12 py-14">
        {p.image && <Img src={p.image} alt={p.seo?.imageAlt || p.title} eager className="w-full rounded-3xl" sizes="(min-width:900px) 860px, 100vw" />}
        <Block title="Project overview" html={p.description} />
        <Block title="Client challenge" html={p.challenge} />
        <Block title="SEO strategy" html={p.strategy} />
        <List title="Work completed" items={p.workCompleted} />
        <Block title="Results" html={p.results} />
        {labels.length > 0 && <section><h2 className="mb-4 text-2xl font-bold">Before and after</h2><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="bg-mint">{['Metric', 'Before', 'After'].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead><tbody>{labels.map((l) => <tr key={l} className="border-b border-forest/10"><th scope="row" className="p-3 font-medium">{l}</th><td className="p-3">{value(p.beforeMetrics, l)}</td><td className="p-3 font-bold text-forest">{value(p.afterMetrics, l)}</td></tr>)}</tbody></table></div></section>}
        {p.gallery?.length > 0 && <section><h2 className="mb-4 text-2xl font-bold">Screenshots</h2><div className="grid gap-4 sm:grid-cols-2">{p.gallery.map((g, i) => <a key={g} href={g} target="_blank" rel="noopener noreferrer"><Img src={g} alt={`${p.title} screenshot ${i + 1}`} sizes="(min-width:640px) 430px, 100vw" className="w-full rounded-2xl border border-forest/10" /></a>)}</div></section>}
        <List title="Tools used" items={p.tools} />
        <Block title="Final outcome" html={p.outcome} />
        {p.testimonial && <section><h2 className="mb-4 text-2xl font-bold">Client testimonial</h2><div className="[&>div]:!grid-cols-1"><Testimonials items={[p.testimonial]} /></div></section>}
      </article>
      <Cta data={data.cta} />
    </>
  );
}
