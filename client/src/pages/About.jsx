import { Cta, Faqs, PageHero, Reveal } from '../components/ui.jsx';

export default function About({ data }) {
  const p = data.page;
  return (
    <>
      <PageHero title={p.heading} intro={p.description} crumbs={[['About Us']]} />
      <div className="wrap space-y-14 py-16">
        <div className="prose-js max-w-3xl" dangerouslySetInnerHTML={{ __html: p.intro || '' }} />
        <div className="grid gap-5 md:grid-cols-2">
          {[['Our Mission', p.mission], ['Our Vision', p.vision]].filter(([, t]) => t).map(([h, t]) => <Reveal key={h}><div className="card h-full !bg-mint"><h2 className="text-2xl font-bold">{h}</h2><p className="mt-3 text-ink/75">{t}</p></div></Reveal>)}
        </div>
        {p.values?.length > 0 && <section><h2 className="mb-6 text-2xl font-bold">Core Values</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{p.values.map((v) => <div key={v.title} className="card lift"><h3 className="font-bold text-forest">{v.title}</h3><p className="mt-2 text-sm text-ink/70">{v.description}</p></div>)}</div></section>}
        <div className="grid gap-10 md:grid-cols-2">
          {[['Skills and Expertise', p.skills], ['Tools We Use', p.tools]].filter(([, l]) => l?.length).map(([h, l]) => <section key={h}><h2 className="mb-4 text-2xl font-bold">{h}</h2><ul className="flex flex-wrap gap-2">{l.map((x) => <li key={x} className="chip !px-4 !py-2 !text-sm">{x}</li>)}</ul></section>)}
        </div>
        {p.approach && <section className="max-w-3xl"><h2 className="text-2xl font-bold">Our Professional Approach</h2><div className="prose-js" dangerouslySetInnerHTML={{ __html: p.approach }} /></section>}
      </div>
      <Faqs items={p.faqs} />
      <Cta data={data.cta} />
    </>
  );
}
