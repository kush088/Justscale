import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import api from '../services/api.js';
import { UIProvider } from './ui.jsx';
import Layout from './Layout.jsx';
import { Login, Forgot, Reset } from './Auth.jsx';
import Dashboard from './Dashboard.jsx';
import { ResourceList, ResourceForm } from './Resource.jsx';
import { RESOURCES } from './resources.js';
import Leads from './Leads.jsx';
import MediaPage from './Media.jsx';
import { SettingsPage, ContentPage } from './Settings.jsx';
import Profile from './Profile.jsx';
import Analytics from './Analytics.jsx';

export default function AdminApp() {
  const [admin, setAdmin] = useState(undefined);
  const [notes, setNotes] = useState({ unread: 0, items: [] });
  const { pathname } = useLocation();
  const boss = admin?.role === 'superadmin';

  useEffect(() => {
    document.title = 'JustScale Admin';
    document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
    api.get('/auth/me').then((r) => setAdmin(r.data.admin)).catch(() => setAdmin(null));
    const id = api.interceptors.response.use((r) => r, (e) => {
      if (e.response?.status === 401 && !e.config.url.startsWith('/auth/')) setAdmin(null);
      return Promise.reject(e);
    });
    return () => api.interceptors.response.eject(id);
  }, []);

  const refresh = useCallback(() => { api.get('/dashboard').then((r) => setNotes({ unread: boss ? r.data.unread : 0, items: boss ? r.data.notifications : [] })).catch(() => {}); }, [boss]);
  useEffect(() => {
    if (!admin) return undefined;
    refresh();
    const t = setInterval(refresh, 60000);
    return () => clearInterval(t);
  }, [admin, pathname, refresh]);

  if (admin === undefined) return <p className="p-10 text-sm" role="status">Loading…</p>;
  const logout = async () => { await api.post('/auth/logout').catch(() => {}); setAdmin(null); };
  const only = (el) => (boss ? el : <Navigate to="/admin/dashboard" replace />);

  return (
    <UIProvider>
      <Routes>
        <Route path="/admin/login" element={admin ? <Navigate to="/admin/dashboard" replace /> : <Login setAdmin={setAdmin} />} />
        <Route path="/admin/forgot-password" element={<Forgot />} />
        <Route path="/admin/reset-password" element={<Reset />} />
        <Route path="/admin/*" element={!admin ? <Navigate to="/admin/login" replace /> : (
          <Layout admin={admin} onLogout={logout} notes={notes}>
            <Routes>
              <Route path="dashboard" element={<Dashboard />} />
              {Object.keys(RESOURCES).flatMap((name) => {
                const guard = (el) => (name === 'redirects' ? only(el) : el);
                return [<Route key={name} path={name} element={guard(<ResourceList key={name} name={name} />)} />, <Route key={`${name}-id`} path={`${name}/:id`} element={guard(<ResourceForm key={name} name={name} />)} />];
              })}
              <Route path="inquiries" element={only(<Leads key="c" base="contact" title="Contact Inquiries" onRead={refresh} />)} />
              <Route path="audits" element={only(<Leads key="a" base="audit-requests" title="SEO Audit Requests" onRead={refresh} />)} />
              <Route path="media" element={<MediaPage />} />
              <Route path="content" element={<ContentPage />} />
              {['seo', 'navigation', 'footer', 'social'].map((k) => <Route key={k} path={k} element={only(<SettingsPage key={k} kind={k} />)} />)}
              <Route path="settings" element={only(<SettingsPage key="general" kind="general" />)} />
              <Route path="analytics" element={only(<Analytics />)} />
              <Route path="profile" element={<Profile admin={admin} setAdmin={setAdmin} />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Routes>
          </Layout>
        )} />
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </UIProvider>
  );
}
