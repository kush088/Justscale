import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Loader2 } from 'lucide-react';
import api, { errorText } from '../services/api.js';
import { track } from '../utils/track.js';

export default function LeadForm({ type, services }) {
  const audit = type === 'audit';
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const [done, setDone] = useState('');
  const [fail, setFail] = useState('');
  const submit = async (values) => {
    setFail('');
    try {
      const { data } = await api.post(audit ? '/audit-requests' : '/contact', values);
      // Counted only after the server has saved the lead. No personal details are sent.
      track('generate_lead', { form_type: audit ? 'seo_audit' : 'contact', service: values.service || 'not_specified' });
      setDone(data.message);
      reset();
    } catch (e) { setFail(errorText(e)); }
  };
  if (done) {
    return <div className="card text-center" role="status"><CheckCircle2 className="mx-auto text-forest" size={44} /><p className="mt-4 font-semibold">{done}</p><button className="btn-light mt-5" onClick={() => setDone('')}>Send another</button></div>;
  }
  const field = (name, label, props = {}, rules = {}) => (
    <div className={props.wide ? 'sm:col-span-2' : ''}>
      <label className="label" htmlFor={name}>{label}{rules.required && ' *'}</label>
      {props.as === 'textarea'
        ? <textarea id={name} rows="4" className="input" aria-invalid={!!errors[name]} {...register(name, rules)} />
        : <input id={name} type={props.type || 'text'} autoComplete={props.auto} placeholder={props.placeholder} className="input" aria-invalid={!!errors[name]} {...register(name, rules)} />}
      {errors[name] && <p className="err">{errors[name].message}</p>}
    </div>
  );
  return (
    <form onSubmit={handleSubmit(submit)} noValidate method="post" className="card grid gap-4 sm:grid-cols-2">
      {field('name', 'Full name', { auto: 'name' }, { required: 'Enter your name', minLength: { value: 2, message: 'Enter your name' } })}
      {field('email', 'Email address', { type: 'email', auto: 'email' }, { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })}
      {field('phone', 'Phone number', { type: 'tel', auto: 'tel' }, { pattern: { value: /^[0-9+()\-\s]*$/, message: 'Enter a valid phone number' } })}
      {field('website', 'Website URL', { placeholder: 'example.com', auto: 'url' }, audit ? { required: 'Enter your website URL' } : {})}
      {audit && field('business', 'Business name', { auto: 'organization' })}
      <div className={audit ? '' : 'sm:col-span-2'}>
        <label className="label" htmlFor="service">Required service</label>
        <select id="service" className="input" {...register('service')}>
          <option value="">Not sure yet</option>
          {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
        </select>
      </div>
      {field('message', 'Message', { as: 'textarea', wide: true }, audit ? {} : { required: 'Enter a message', minLength: { value: 5, message: 'Tell us a little more' } })}
      <input type="text" tabIndex="-1" autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" {...register('company_url_hp')} />
      {fail && <p className="err sm:col-span-2" role="alert">{fail}</p>}
      <button className="btn-dark sm:col-span-2" disabled={isSubmitting}>{isSubmitting && <Loader2 size={16} className="animate-spin" />}{audit ? 'Get My Free Audit' : 'Send Message'}</button>
      <p className="text-xs text-ink/70 sm:col-span-2">We use these details only to reply to your request. See our <a className="underline" href="/privacy-policy">Privacy Policy</a>.</p>
    </form>
  );
}
