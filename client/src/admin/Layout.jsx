import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, FolderKanban, Newspaper, Tags, Quote, SearchCheck, ClipboardList, Mail, Image, PenSquare, Menu, PanelBottom, Share2, Settings, UserCircle, LogOut, Bell, PanelLeft, Activity, CornerDownRight, Folder, Hash } from 'lucide-react';
import api from '../services/api.js';

const NAV = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['services', 'Services', Briefcase], ['projects', 'Projects', FolderKanban], ['project-categories', 'Project Categories', Folder], ['blog', 'Blog Posts', Newspaper], ['categories', 'Blog Categories', Tags], ['tags', 'Tags', Hash], ['testimonials', 'Testimonials', Quote],
  ['seo', 'SEO Settings', SearchCheck, true], ['redirects', 'Redirects', CornerDownRight, true], ['audits', 'SEO Audit Requests', ClipboardList, true], ['inquiries', 'Contact Inquiries', Mail, true], ['media', 'Media Library', Image], ['content', 'Website Content', PenSquare], ['navigation', 'Navigation Menu', Menu, true], ['footer', 'Footer Settings', PanelBottom, true], ['social', 'Social Links', Share2, true], ['settings', 'General Settings', Settings, true], ['analytics', 'Analytics', Activity, true], ['profile', 'Admin Profile', UserCircle],
];

export default function Layout({ admin, onLogout, notes, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState('');
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const boss = admin.role === 'superadmin';
  useEffect(() => { setMobile(false); setMenu(''); setQ(''); }, [pathname]);
  useEffect(() => {
    if (q.length < 2) { setResults([]); return undefined; }
    const t = setTimeout(() => api.get('/dashboard/search', { params: { q } }).then((r) => setResults(r.data.items)).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="flex min-h-screen bg-paper text-sm">
      {mobile && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setMobile(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-forest/10 bg-white transition-all lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobile ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'w-16' : 'w-60'}`}>
        <Link to="/admin/dashboard" className="flex h-16 items-center gap-2 px-4 font-display font-extrabold text-forest"><img src="/favicon.svg" alt="" width="30" />{!collapsed && 'JustScale'}</Link>
        <nav aria-label="Admin" className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {NAV.filter((n) => boss || !n[3]).map(([to, label, I]) => <NavLink key={to} to={`/admin/${to}`} title={label} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 ${isActive ? 'bg-forest font-semibold text-white' : 'hover:bg-mint'}`}><I size={17} className="shrink-0" />{collapsed ? <span className="sr-only">{label}</span> : label}</NavLink>)}
          <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-mint" title="Logout"><LogOut size={17} />{!collapsed && 'Logout'}</button>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-forest/10 bg-white px-4">
          <button aria-label="Toggle sidebar" onClick={() => { if (window.innerWidth < 1024) { setCollapsed(false); setMobile(true); } else setCollapsed(!collapsed); }}><PanelLeft size={20} /></button>
          <div className="relative max-w-md flex-1">
            <input className="input !py-2" placeholder="Search content and leads" aria-label="Global search" value={q} onChange={(e) => setQ(e.target.value)} />
            {q.length >= 2 && <ul className="absolute inset-x-0 top-11 max-h-80 overflow-y-auto rounded-xl border bg-white p-1 shadow-soft">{results.length ? results.map((r) => <li key={r.to}><button className="flex w-full justify-between rounded-lg px-3 py-2 text-left hover:bg-mint" onClick={() => { setQ(''); navigate(r.to); }}><span className="truncate">{r.label}</span><span className="text-xs text-ink/50">{r.type}</span></button></li>) : <li className="px-3 py-2 text-ink/50">No matches</li>}</ul>}
          </div>
          <a href="/" target="_blank" rel="noopener noreferrer" className="ml-auto hidden text-forest underline sm:block">View site</a>
          {boss && <div className="relative ml-auto sm:ml-0">
            <button aria-label={`Notifications: ${notes.unread} unread`} className="relative p-1" onClick={() => setMenu(menu === 'bell' ? '' : 'bell')}><Bell size={20} />{notes.unread > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{notes.unread}</span>}</button>
            {menu === 'bell' && <ul className="absolute right-0 top-10 w-64 rounded-xl border bg-white p-1 shadow-soft">{notes.items.length ? notes.items.map((n) => <li key={n._id}><Link className="block rounded-lg px-3 py-2 hover:bg-mint" to={`/admin/${n.type === 'audit' ? 'audits' : 'inquiries'}?open=${n._id}`}>{n.type === 'audit' ? 'Audit request' : 'Inquiry'} from <b>{n.name}</b></Link></li>) : <li className="px-3 py-3 text-ink/50">No unread leads</li>}</ul>}
          </div>}
          <div className={`relative ${boss ? '' : 'ml-auto'}`}>
            <button className="flex items-center gap-2" onClick={() => setMenu(menu === 'me' ? '' : 'me')} aria-expanded={menu === 'me'}><span className="grid h-8 w-8 place-items-center rounded-full bg-brand font-bold text-forest">{admin.name[0]?.toUpperCase()}</span><span className="hidden md:block">{admin.name}</span></button>
            {menu === 'me' && <div className="absolute right-0 top-10 w-44 rounded-xl border bg-white p-1 shadow-soft"><Link to="/admin/profile" className="block rounded-lg px-3 py-2 hover:bg-mint">Profile</Link><button className="w-full rounded-lg px-3 py-2 text-left hover:bg-mint" onClick={onLogout}>Logout</button></div>}
          </div>
        </header>
        <div className="mx-auto max-w-6xl p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
