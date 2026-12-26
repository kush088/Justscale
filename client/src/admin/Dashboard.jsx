import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import api from '../services/api.js';
import { LoadError, Skeleton, Title, useLoad } from './ui.jsx';

export default function Dashboard() {
  const { data, error, reload } = useLoad(() => api.get('/dashboard'), []);
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Skeleton />;
  const cards = [['Total services', data.services, 'services'], ['Total projects', data.projects, 'projects'], ['Published posts', data.published, 'blog'], ['Draft posts', data.drafts, 'blog'], ['Total inquiries', data.inquiries, 'inquiries'], ['SEO audit requests', data.audits, 'audits'], ['Unread messages', data.unread, data.unreadAudit > data.unreadContact ? 'audits' : 'inquiries']];
  return (
    <>
      <Title text="Dashboard" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map(([label, n, to]) => <Link key={label} to={`/admin/${to}`} className="acard hover:border-brand"><p className="text-sm text-ink/60">{label}</p><p className="mt-1 font-display text-3xl font-extrabold text-forest">{n}</p></Link>)}</div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {[['Leads in the last 6 months', data.leadsByMonth, 'month', [['inquiries', '#173D2B'], ['audits', '#6fcf6a']]], ['Leads by status', data.leadsByStatus, 'status', [['count', '#173D2B']]]].map(([title, rows, x, bars]) => (
          <section key={title} className="acard">
            <h2 className="mb-3 font-bold">{title}</h2>
            {rows.length ? <div className="h-64"><ResponsiveContainer><BarChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="#E8F7E5" /><XAxis dataKey={x} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={28} /><Tooltip />{bars.length > 1 && <Legend />}{bars.map(([k, fill]) => <Bar key={k} dataKey={k} fill={fill} radius={[5, 5, 0, 0]} />)}</BarChart></ResponsiveContainer></div> : <p className="py-10 text-center text-sm text-ink/50">No leads yet.</p>}
          </section>
        ))}
      </div>
      <section className="acard mt-5"><h2 className="mb-3 font-bold">Recent activity</h2>{data.activity.length ? <ul className="space-y-2 text-sm">{data.activity.map((a) => <li key={a._id} className="flex justify-between gap-3 border-b border-forest/5 pb-2"><span><b>{a.adminName}</b> {a.action} {a.entity} “{a.label}”</span><time className="shrink-0 text-xs text-ink/50">{new Date(a.createdAt).toLocaleString()}</time></li>)}</ul> : <p className="text-sm text-ink/50">Changes you make will appear here.</p>}</section>
    </>
  );
}
