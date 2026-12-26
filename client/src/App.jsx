import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import PublicSite from './routes/PublicSite.jsx';

const Admin = lazy(() => import('./admin/AdminApp.jsx'));

export default function App({ initial }) {
  const { pathname } = useLocation();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <Suspense fallback={<p className="p-10 text-sm">Loading dashboard…</p>}><Admin /></Suspense>;
  }
  return <PublicSite initial={initial} />;
}
