import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import HeroDashboard from '../components/HeroDashboard.jsx';
import Icon from '../components/Icon.jsx';
import { Cta, Faqs, Heading, Reveal, SmartLink } from '../components/ui.jsx';
import { ServiceGrid, ProjectGrid, PostGrid, Testimonials } from '../components/Cards.jsx';

const Highlight = ({ text = '', words = '' }) => {
  const list = words.split(',').map((w) => w.trim()).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!list.length) return text;
  const parts = text.split(new RegExp(`(${list.join('|')})`, 'gi'));
  return parts.map((p, i) => (i % 2 ? <span key={i} className="text-forest underline decoration-brand decoration-[6px] underline-offset-4">{p}</span> : p));
};

const span = ['md:col-span-2', '', '', 'md:col-span-2', 'md:col-span-2', ''];
function Why({ why }) {
  if (!why?.items?.length) return null;
  return (
    <section className="bg-paper py-20"><div className="wrap">
      <Heading title={why.heading} />
      <div className="grid gap-5 md:grid-cols-3">
        {why.items.map((w, i) => (
          <Reveal key={w.title} className={span[i % 6]} delay={(i % 3) * 80}>
            <article className={`card lift group relative h-full overflow-hidden ${i % 6 === 0 ? '!bg-forest text-white' : i % 6 === 4 ? '!bg-mint' : ''}`}>
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand/25 transition duration-500 group-hover:scale-150" />
              <Icon name={w.icon} size={28} className="relative mb-8" />
              <h3 className="relative text-xl font-bold">{w.title}</h3>
              <p className="relative mt-2 text-sm opacity-75">{w.description}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </div></section>
  );
}

export function Process({ process }) {
  if (!process?.steps?.length) return null;
  return (
    <section className="py-20"><div className="wrap">
      <Heading title={process.heading} />
      <ol className="relative grid gap-8 md:grid-cols-4">
        <li aria-hidden="true" className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-brand via-forest/40 to-brand md:block" />
        {process.steps.map((s, i) => (
          <li key={s.title} className="relative text-center"><Reveal delay={i * 120}>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-brand bg-white text-forest shadow-soft"><Icon name={s.icon} size={24} /></span>
            <p className="mt-4 text-sm font-bold text-forest/60">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="font-bold">{s.title}</h3>
            <p className="mt-2 text-sm text-ink/70">{s.description}</p>
          </Reveal></li>
        ))}
      </ol>
    </div></section>
  );
}

export default function Home({ data }) {
  const { page } = data;
  const hero = page.hero || {};
  const sections = {
    services: data.services.length > 0 && <section className="py-20"><div className="wrap"><Heading title={page.servicesHeading} intro={page.servicesIntro} /><ServiceGrid items={data.services} /></div></section>,
    why: <Why why={page.why} />,
    projects: data.projects.length > 0 && <section className="py-20"><div className="wrap"><Heading title={page.projectsHeading} /><ProjectGrid items={data.projects} /><p className="mt-10 text-center"><Link to="/projects" className="btn-light">All projects <ArrowRight size={16} /></Link></p></div></section>,
    process: <Process process={page.process} />,
    testimonials: data.testimonials.length > 0 && <section className="bg-paper py-20"><div className="wrap"><Heading title="What Clients Say" /><Testimonials items={data.testimonials} /></div></section>,
    faqs: <Faqs items={page.faqs} />,
    blog: data.posts.length > 0 && <section className="py-20"><div className="wrap"><Heading title="From the Blog" /><PostGrid items={data.posts} /></div></section>,
    cta: <Cta data={data.cta} />,
  };
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-mint via-mint/60 to-white pb-20 pt-32">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
        <div className="wrap relative grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="inline-block rounded-full border border-forest/10 bg-white px-4 py-1.5 text-xs font-semibold text-forest">{hero.label}</p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] md:text-5xl"><span className="block"><Highlight text={hero.headline1} words={hero.highlight} /></span>{' '}<span className="block"><Highlight text={hero.headline2} words={hero.highlight} /></span></h1>
            <p className="mt-6 max-w-lg text-lg text-ink/70">{hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {hero.primaryLabel && <SmartLink to={hero.primaryUrl} className="btn-dark">{hero.primaryLabel} <ArrowRight size={16} /></SmartLink>}
              {hero.secondaryLabel && <SmartLink to={hero.secondaryUrl} className="btn-light">{hero.secondaryLabel}</SmartLink>}
            </div>
          </div>
          <HeroDashboard />
        </div>
      </section>
      {page.banner?.enabled && page.banner.text && <SmartLink to={page.banner.url || '/contact'} className="block bg-forest py-3 text-center text-sm font-medium text-white">{page.banner.text}</SmartLink>}
      {(page.sections || []).filter((s) => s.enabled).map((s) => <div key={s.key}>{sections[s.key]}</div>)}
    </>
  );
}
