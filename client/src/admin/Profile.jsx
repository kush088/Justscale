import { useForm } from 'react-hook-form';
import api, { errorText } from '../services/api.js';
import { Title, useLoad, useUI } from './ui.jsx';

function Form({ title, fields, onSubmit, button, values }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({ defaultValues: values });
  return (
    <form className="acard space-y-3" onSubmit={handleSubmit(async (v) => { if (await onSubmit(v)) reset(values ? v : {}); })}>
      <h2 className="font-bold">{title}</h2>
      {fields.map(([name, label, type = 'text']) => <div key={name}><label className="label" htmlFor={`${title}-${name}`}>{label}</label>{type === 'role' ? <select id={`${title}-${name}`} className="input" {...register(name)}><option value="editor">Editor (content only)</option><option value="superadmin">Super admin</option></select> : <input id={`${title}-${name}`} type={type} className="input" autoComplete={type === 'password' ? 'new-password' : undefined} {...register(name)} />}</div>)}
      <button className="abtn-dark" disabled={isSubmitting}>{button}</button>
    </form>
  );
}

export default function Profile({ admin, setAdmin }) {
  const { toast, confirm } = useUI();
  const boss = admin.role === 'superadmin';
  const team = useLoad(() => (boss ? api.get('/admins') : Promise.resolve({ data: { items: [] } })), [boss]);
  const run = async (fn, ok) => { try { const r = await fn(); toast(ok); return r || true; } catch (e) { toast(errorText(e), 'error'); return false; } };
  return (
    <>
      <Title text="Admin Profile" />
      <p className="mb-3 text-sm text-ink/60">Role: <b>{admin.role}</b></p>
      <div className="grid gap-5 lg:grid-cols-2">
        <Form title="Profile" button="Save profile" values={{ name: admin.name, email: admin.email, currentPassword: '' }} fields={[['name', 'Name'], ['email', 'Email', 'email'], ['currentPassword', 'Current password (only to change email)', 'password']]} onSubmit={(v) => run(async () => setAdmin((await api.put('/auth/profile', v)).data.admin), 'Profile updated')} />
        <Form title="Change password" button="Change password" fields={[['currentPassword', 'Current password', 'password'], ['newPassword', 'New password (10+ characters, letters and numbers)', 'password']]} onSubmit={(v) => run(() => api.put('/auth/password', v), 'Password changed')} />
        {boss && <>
          <Form title="Add team member" button="Create account" fields={[['name', 'Name'], ['email', 'Email', 'email'], ['password', 'Temporary password', 'password'], ['role', 'Role', 'role']]} onSubmit={(v) => run(async () => { await api.post('/admins', v); team.reload(); }, 'Account created')} />
          <section className="acard"><h2 className="mb-3 font-bold">Team</h2><ul className="space-y-2 text-sm">{team.data?.items.map((a) => <li key={a._id} className="flex items-center justify-between gap-2"><span>{a.name} · {a.email} · {a.role}</span>{a._id !== admin._id && <button className="text-red-700 underline" onClick={async () => { if (await confirm(`Remove ${a.email}?`)) run(async () => { await api.delete(`/admins/${a._id}`); team.reload(); }, 'Removed'); }}>Remove</button>}</li>)}</ul></section>
        </>}
      </div>
    </>
  );
}
