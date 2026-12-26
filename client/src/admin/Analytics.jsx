import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api.js';
import { LoadError, Skeleton, Title, useLoad } from './ui.jsx';

const Stat = ({ label, value }) => <div className="acard"><p className="text-sm text-ink/60">{label}</p><p className="font-display text-2xl font-extrabold text-forest">{value}</p></div>;
const Table = ({ title, head, rows }) => <section className="acard overflow-x-auto"><h2 className="mb-2 font-bold">{title}</h2>{rows.length ? <table className="w-full text-left text-sm"><thead><tr>{head.map((h) => <th key={h} className="py-1 pr-3">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-t border-forest/5">{r.map((c, i) => <td key={i} className="max-w-[16rem] truncate py-1.5 pr-3">{c}</td>)}</tr>)}</tbody></table> : <p className="text-sm text-ink/50">No data for this period.</p>}</section>;

export default function Analytics() {
  const { data, error, reload } = useLoad(() => api.get('/analytics'), []);
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Skeleton />;
  const { status, ga4, search, errors = [] } = data;
  return (
    <>
      <Title text="Website Analytics" />
      {errors.map((e) => <p key={e} className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{e}</p>)}
      {(!status.ga4 || !status.searchConsole) && (
        <section className="acard mb-5">
          <h2 className="font-bold">Connect your data</h2>
          <p className="mt-1 text-sm">Google Analytics 4: <b>{status.ga4 ? 'Connected' : 'Not connected'}</b> · Search Console: <b>{status.searchConsole ? 'Connected' : 'Not connected'}</b></p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            <li>In Google Cloud, enable the “Google Analytics Data API” and “Google Search Console API”.</li>
            <li>Create a service account and download its JSON key.</li>
            <li>Add the service account email as a Viewer on your GA4 property and as a user in Search Console.</li>
            <li>On the server set <code>GOOGLE_SERVICE_ACCOUNT_JSON</code> (base64 of the key file), <code>GA4_PROPERTY_ID</code> and <code>GSC_SITE_URL</code>, then restart.</li>
          </ol>
          {status.serviceAccountEmail && <p className="mt-2 text-sm">Service account: <b>{status.serviceAccountEmail}</b></p>}
        </section>
      )}
      {data.range && <p className="mb-3 text-sm text-ink/60">{data.range.from} to {data.range.to}</p>}
      {ga4 && <>
        <div className="grid grid-cols-3 gap-3"><Stat label="Visitors" value={ga4.visitors} /><Stat label="Sessions" value={ga4.sessions} /><Stat label="Organic sessions" value={ga4.organic} /></div>
        <section className="acard my-4 h-64"><ResponsiveContainer><LineChart data={ga4.daily}><XAxis dataKey="date" fontSize={10} /><YAxis fontSize={10} width={36} /><Tooltip /><Line dataKey="visitors" stroke="#173D2B" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></section>
        <div className="grid gap-4 lg:grid-cols-2"><Table title="Top landing pages" head={['Page', 'Sessions']} rows={ga4.landingPages.map((p) => [p.page, p.sessions])} /><Table title="Device breakdown" head={['Device', 'Users']} rows={ga4.devices.map((d) => [d.device, d.users])} /></div>
      </>}
      {search && <div className="mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Search clicks" value={search.totals.clicks} /><Stat label="Impressions" value={search.totals.impressions} /><Stat label="Click-through rate" value={`${(search.totals.ctr * 100).toFixed(1)}%`} /><Stat label="Average position" value={search.totals.position.toFixed(1)} /></div>
        <div className="grid gap-4 lg:grid-cols-2"><Table title="Top search queries" head={['Query', 'Clicks', 'Impressions']} rows={search.queries.map((r) => [r.key, r.clicks, r.impressions])} /><Table title="Top pages in search" head={['Page', 'Clicks', 'Impressions']} rows={search.pages.map((r) => [r.key, r.clicks, r.impressions])} /></div>
      </div>}
    </>
  );
}
