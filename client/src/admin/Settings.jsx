import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Field } from './fields.jsx';
import SeoPanel from './SeoPanel.jsx';
import SiteHealth from './SiteHealth.jsx';
import api, { errorText } from '../services/api.js';
import { LoadError, Skeleton, Title, useLoad, useUI } from './ui.jsx';

const f = (name, label, extra = {}) => ({ name, label, ...extra });
const links = [['label', 'Label'], ['url', 'URL (/page or https://…)']];
const titled = [['title', 'Title'], ['description', 'Description', 'textarea']];

const SETTINGS = {
  general: ['General Settings', 'settings', [f('siteName', 'Website name', { half: true }), f('tagline', 'Tagline', { half: true }), f('logo', 'Logo', { type: 'image', half: true }), f('favicon', 'Favicon', { type: 'image', half: true }), f('email', 'Email address', { half: true }), f('phone', 'Phone', { half: true }), f('whatsapp', 'WhatsApp number', { half: true, help: 'With country code, e.g. 91XXXXXXXXXX' }), f('businessHours', 'Business hours', { half: true }), f('address', 'Address', { type: 'textarea' })]],
  social: ['Social Links', 'settings', ['instagram', 'linkedin', 'x', 'facebook', 'youtube'].map((n) => f(`social.${n}`, `${n[0].toUpperCase()}${n.slice(1)} URL`, { half: true }))],
  footer: ['Footer Settings', 'settings', [f('footerAbout', 'Footer description', { type: 'textarea' }), f('copyright', 'Copyright line'), f('footerLinks', 'Extra footer links', { type: 'repeater', columns: links })]],
  navigation: ['Navigation Menu', 'navigation', [f('items', 'Menu items', { type: 'repeater', columns: [...links, ['enabled', 'Visible', 'checkbox']] }), f('ctaLabel', 'Button label', { half: true }), f('ctaUrl', 'Button link', { half: true })]],
  seo: ['Global SEO Settings', 'seo', [f('websiteName', 'Website name', { half: true }), f('canonicalDomain', 'Canonical domain', { half: true, help: 'e.g. https://justscale.in' }), f('defaultTitle', 'Default SEO title'), f('titleTemplate', 'SEO title template', { help: '%s is replaced by the page name.' }), f('defaultDescription', 'Default meta description', { type: 'textarea' }), f('defaultImage', 'Default social sharing image', { type: 'image' }),
    f('googleVerification', 'Google Search Console verification code', { half: true }), f('bingVerification', 'Bing Webmaster verification code', { half: true }), f('googleHtmlFile', 'Google verification HTML file name', { half: true, help: 'e.g. google1234abcd.html (only for the HTML file method)' }), f('ga4Id', 'GA4 measurement ID', { half: true }), f('gtmId', 'Google Tag Manager ID', { half: true, help: 'Do not also configure the same GA4 tag inside GTM.' }),
    f('orgName', 'Organization name', { half: true }), f('orgLogo', 'Organization logo', { type: 'image', half: true }), f('orgDescription', 'Organization description', { type: 'textarea' }), f('orgEmail', 'Business email', { half: true }), f('orgPhone', 'Business phone', { half: true }), f('orgAddress', 'Business address', { help: 'Only a real address. Adding one turns on local business structured data.' }), f('areaServed', 'Areas served', { help: 'Comma separated, e.g. Gujarat, India' }), f('socialProfiles', 'Social media profile URLs', { type: 'list' }),
    f('indexSite', 'Default indexing', { type: 'checkbox', hint: 'Allow search engines to index the site', half: true }), f('language', 'Default language code', { half: true })]],
};

export function SettingsPage({ kind }) {
  const [title, endpoint, fields] = SETTINGS[kind];
  const { toast } = useUI();
  const { data, error, reload } = useLoad(() => api.get(`/${endpoint}`), [kind]);
  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  useEffect(() => { if (data) reset(data.item); }, [data, reset]);
  const save = async (values) => {
    try {
      if (values.socialProfiles) values.socialProfiles = values.socialProfiles.map((x) => x.trim()).filter(Boolean);
      for (const k of ['footerLinks', 'items']) if (values[k]) values[k] = values[k].filter((r) => r.label && r.url);
      await api.put(`/${endpoint}`, values);
      toast('Settings saved');
      reload();
    } catch (e) { toast(errorText(e), 'error'); }
  };
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Skeleton />;
  return (
    <>
    <form onSubmit={handleSubmit(save)}>
      <Title text={title}><button className="abtn-dark" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save changes'}</button></Title>
      <div className="acard grid gap-4 md:grid-cols-2">{fields.map((fd) => <Controller key={fd.name} name={fd.name} control={control} render={({ field }) => <Field field={fd} value={field.value} onChange={field.onChange} />} />)}</div>
    </form>
    {kind === 'seo' && <SiteHealth />}
    </>
  );
}

const PAGE_FIELDS = {
  home: [f('hero.label', 'Hero label'), f('hero.headline1', 'Headline line 1', { half: true }), f('hero.headline2', 'Headline line 2', { half: true }), f('hero.highlight', 'Words to highlight', { help: 'Comma separated' }), f('hero.description', 'Hero description', { type: 'textarea' }), f('hero.primaryLabel', 'Primary button text', { half: true }), f('hero.primaryUrl', 'Primary button link', { half: true }), f('hero.secondaryLabel', 'Second button text', { half: true }), f('hero.secondaryUrl', 'Second button link', { half: true }),
    f('banner.enabled', 'Homepage banner', { type: 'checkbox', hint: 'Show banner', half: true }), f('banner.text', 'Banner text', { half: true }), f('banner.url', 'Banner link'),
    f('sections', 'Homepage sections (order and visibility)', { type: 'repeater', fixed: true, columns: [['key', 'Section', 'readonly'], ['enabled', 'Visible', 'checkbox']] }),
    f('servicesHeading', 'Services heading', { half: true }), f('servicesIntro', 'Services intro', { half: true }), f('why.heading', 'Why Choose Us heading'), f('why.items', 'Why Choose Us cards', { type: 'repeater', columns: [['icon', 'Icon', 'icon'], ...titled] }), f('projectsHeading', 'Projects heading'), f('process.heading', 'Process heading'), f('process.steps', 'Process steps', { type: 'repeater', columns: [['icon', 'Icon', 'icon'], ...titled] }), f('faqs', 'Homepage FAQs', { type: 'repeater', columns: [['question', 'Question'], ['answer', 'Answer', 'textarea']] })],
  cta: [f('heading', 'Heading'), f('description', 'Description', { type: 'textarea' }), f('buttonLabel', 'Button text', { half: true }), f('buttonUrl', 'Button link', { half: true })],
  about: [f('heading', 'Heading'), f('description', 'Description', { type: 'textarea' }), f('intro', 'Brand introduction', { type: 'richtext' }), f('mission', 'Mission', { type: 'textarea', half: true }), f('vision', 'Vision', { type: 'textarea', half: true }), f('values', 'Core values', { type: 'repeater', columns: titled }), f('skills', 'Skills and expertise', { type: 'list', half: true }), f('tools', 'Tools used', { type: 'list', half: true }), f('approach', 'Professional approach', { type: 'richtext' })],
  legal: [f('heading', 'Heading'), f('content', 'Content', { type: 'richtext' })],
  simple: [f('heading', 'Heading'), f('description', 'Introduction', { type: 'textarea' })],
};
const faqField = f('faqs', 'FAQs', { type: 'repeater', columns: [['question', 'Question'], ['answer', 'Answer', 'textarea']] });
const fieldsFor = (key) => PAGE_FIELDS[key] || (['privacy-policy', 'terms-and-conditions'].includes(key) ? PAGE_FIELDS.legal : [...PAGE_FIELDS.simple, ...(key === 'free-seo-audit' ? [f('points', 'What visitors get', { type: 'list' })] : []), faqField]);
const PATHS = { home: '/' };

const get = (o, path) => path.split('.').reduce((a, k) => a?.[k], o);
const set = (o, path, v) => { const [k, ...rest] = path.split('.'); return { ...o, [k]: rest.length ? set(o?.[k] || {}, rest.join('.'), v) : v }; };

function PageEditor({ page }) {
  const { toast } = useUI();
  const [data, setData] = useState(page.data || {});
  const [seo, setSeo] = useState(page.seo || {});
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      let clean = data;
      for (const fd of fieldsFor(page.key)) {
        const v = get(clean, fd.name);
        if (fd.type === 'list' && v) clean = set(clean, fd.name, v.map((x) => x.trim()).filter(Boolean));
        if (fd.type === 'repeater' && v && !fd.fixed) clean = set(clean, fd.name, v.filter((r) => r.title || r.question));
      }
      await api.put(`/pages/${page.key}`, { data: clean, seo });
      toast('Page saved');
    } catch (e) { toast(errorText(e), 'error'); }
    setBusy(false);
  };
  return (
    <>
      <div className="acard grid gap-4 md:grid-cols-2">{fieldsFor(page.key).map((fd) => <Field key={fd.name} field={fd} value={get(data, fd.name)} onChange={(v) => setData((d) => set(d, fd.name, v))} />)}</div>
      {page.key !== 'cta' && <SeoPanel seo={seo} onChange={setSeo} path={PATHS[page.key] || `/${page.key}`} fallbackTitle={data.heading || 'Home'} fallbackDescription={data.description || data.hero?.description || ''} html={data.content || [data.intro, data.approach].join('')} id={page._id} />}
      <div className="mt-4 text-right"><button className="abtn-dark" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save page'}</button></div>
    </>
  );
}

export function ContentPage() {
  const [key, setKey] = useState('home');
  const { data, error, reload } = useLoad(() => api.get(`/pages/${key}`), [key]);
  const list = useLoad(() => api.get('/pages'), []);
  return (
    <>
      <Title text="Website Content"><select className="input" aria-label="Choose page" value={key} onChange={(e) => setKey(e.target.value)}>{list.data?.items.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</select></Title>
      <p className="mb-3 text-sm text-ink/60">Testimonials, services and projects are managed in their own sections.</p>
      {error ? <LoadError error={error} reload={reload} /> : data?.item.key === key ? <PageEditor key={key} page={data.item} /> : <Skeleton />}
    </>
  );
}
