import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import LeadForm from '../components/LeadForm.jsx';
import { SocialIcon } from '../components/Icon.jsx';
import { Faqs, PageHero } from '../components/ui.jsx';
import { whatsappUrl } from '../layouts/PublicLayout.jsx';
import { formatDate } from '../utils/images.js';

export function contact({ data, global }) {
  const s = global.settings;
  const info = [[Mail, s.email, `mailto:${s.email}`], [Phone, s.phone, `tel:${s.phone}`], [MapPin, s.address], [Clock, s.businessHours]].filter(([, v]) => v);
  const socials = Object.entries(s.social || {}).filter(([, u]) => /^https?:\/\//.test(u || ''));
  return (
    <>
      <PageHero title={data.page.heading} intro={data.page.description} crumbs={[['Contact Us']]} />
      <div className="wrap grid gap-8 py-14 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-xl font-bold">{s.siteName}</h2><p className="text-sm text-ink/60">{s.tagline}</p>
            <ul className="mt-5 space-y-3 text-sm">{info.map(([I, v, href]) => <li key={v} className="flex gap-3"><I size={18} className="shrink-0 text-forest" />{href ? <a href={href} className="hover:underline">{v}</a> : v}</li>)}</ul>
            {!info.length && <p className="mt-4 text-sm text-ink/70">Use the form and we will reply by email.</p>}
            {s.whatsapp && <a href={whatsappUrl(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-dark mt-6 w-full"><MessageCircle size={16} />Chat on WhatsApp</a>}
          </div>
          {socials.length > 0 && <div className="card"><h2 className="font-bold">Follow us</h2><ul className="mt-3 space-y-2">{socials.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm capitalize hover:underline"><SocialIcon name={n} />{n}</a></li>)}</ul></div>}
        </div>
        <LeadForm type="contact" services={global.services} />
      </div>
      <Faqs items={data.page.faqs} />
    </>
  );
}

export function audit({ data, global }) {
  return (
    <>
      <PageHero title={data.page.heading} intro={data.page.description} crumbs={[['Free SEO Audit']]} />
      <div className="wrap grid gap-8 py-14 lg:grid-cols-[1fr_1.6fr]">
        <div className="card self-start !bg-forest text-white"><h2 className="text-xl font-bold">What you get</h2><ul className="mt-5 space-y-4">{(data.page.points || []).map((p) => <li key={p} className="flex gap-3 text-sm"><CheckCircle2 size={18} className="shrink-0 text-brand" />{p}</li>)}</ul></div>
        <LeadForm type="audit" services={global.services} />
      </div>
      <Faqs items={data.page.faqs} />
    </>
  );
}

export function legal({ data }) {
  return (
    <>
      <PageHero title={data.page.heading} crumbs={[[data.page.heading]]}><p className="mt-3 text-sm text-ink/60">Last updated {formatDate(data.updatedAt)}</p></PageHero>
      <div className="prose-js wrap max-w-3xl py-10" dangerouslySetInnerHTML={{ __html: data.page.content || '' }} />
    </>
  );
}

export function notfound() {
  return (
    <section className="grid min-h-screen place-items-center bg-gradient-to-b from-mint to-white px-5 text-center">
      <div>
        <p className="font-display text-8xl font-extrabold text-forest">404</p>
        <h1 className="mt-2 text-2xl font-bold">This page didn’t rank.</h1>
        <p className="mt-3 text-ink/70">The page you are looking for does not exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3"><Link to="/" className="btn-dark">Back home</Link><Link to="/services" className="btn-light">Our services</Link></div>
      </div>
    </section>
  );
}
