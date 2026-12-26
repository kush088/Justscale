import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api, { errorText } from '../services/api.js';

function Shell({ title, children }) {
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-mint to-white p-4">
      <div className="card w-full max-w-sm"><p className="flex items-center gap-2 font-display font-extrabold text-forest"><img src="/favicon.svg" alt="" width="28" />JustScale</p><h1 className="mb-5 mt-4 text-2xl font-extrabold">{title}</h1>{children}</div>
    </main>
  );
}

function AuthForm({ fields, button, onSubmit }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [msg, setMsg] = useState({});
  return (
    <form noValidate method="post" className="space-y-4" onSubmit={handleSubmit(async (v) => { setMsg({}); try { const text = await onSubmit(v); if (text) setMsg({ ok: text }); } catch (e) { setMsg({ error: errorText(e) }); } })}>
      {fields.map(([name, label, type]) => <div key={name}><label className="label" htmlFor={name}>{label}</label><input id={name} type={type} className="input" autoComplete={name === 'email' ? 'username' : name === 'password' ? 'current-password' : undefined} {...register(name, { required: `${label} is required` })} />{errors[name] && <p className="err">{errors[name].message}</p>}</div>)}
      {msg.error && <p className="err" role="alert">{msg.error}</p>}
      {msg.ok && <p className="text-sm text-forest" role="status">{msg.ok}</p>}
      <button className="btn-dark w-full" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : button}</button>
    </form>
  );
}

export function Login({ setAdmin }) {
  const navigate = useNavigate();
  return (
    <Shell title="Admin sign in">
      <AuthForm button="Sign in" fields={[['email', 'Email', 'email'], ['password', 'Password', 'password']]} onSubmit={async (v) => { setAdmin((await api.post('/auth/login', v)).data.admin); navigate('/admin/dashboard', { replace: true }); }} />
      <Link to="/admin/forgot-password" className="mt-4 block text-center text-sm underline">Forgot password?</Link>
    </Shell>
  );
}
export const Forgot = () => (
  <Shell title="Reset password">
    <AuthForm button="Send reset link" fields={[['email', 'Email', 'email']]} onSubmit={async (v) => (await api.post('/auth/forgot-password', v)).data.message} />
    <Link to="/admin/login" className="mt-4 block text-center text-sm underline">Back to sign in</Link>
  </Shell>
);
export function Reset() {
  const [params] = useSearchParams();
  return (
    <Shell title="Choose a new password">
      <AuthForm button="Update password" fields={[['password', 'New password', 'password']]} onSubmit={async (v) => (await api.post('/auth/reset-password', { ...v, token: params.get('token') })).data.message} />
      <Link to="/admin/login" className="mt-4 block text-center text-sm underline">Back to sign in</Link>
    </Shell>
  );
}
