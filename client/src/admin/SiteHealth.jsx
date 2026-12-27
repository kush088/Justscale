import { useState } from 'react';
import api, { errorText } from '../services/api.js';

export default function SiteHealth() {
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async () => {
    setBusy(true); setError('');
    try { setReport((await api.get('/seo/health')).data); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  };
  const bad = report?.pages.filter((p) => p.issues.length) || [];
  return (
    <section className="acard mt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Site SEO health</h2>
        <button type="button" className="abtn-dark" onClick={run} disabled={busy}>{busy ? 'Checking…' : 'Check all pages'}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {report && <>
        <p className="mt-3 text-sm">Public address: <b>{report.domain}</b>. {report.pages.length} published pages checked, {bad.length} with something to review.</p>
        {report.warnings.length > 0 && <ul className="mt-3 list-disc pl-5 text-sm text-orange-700">{report.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
        {bad.length > 0 && <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="bg-paper"><th className="p-2">Page</th><th className="p-2">Title</th><th className="p-2">To review</th></tr></thead><tbody>{bad.map((p) => <tr key={p.path} className="border-t border-forest/5"><td className="p-2"><a className="underline" href={p.path} target="_blank" rel="noopener noreferrer">{p.path}</a></td><td className="p-2">{p.title}</td><td className="p-2">{p.issues.join(', ')}</td></tr>)}</tbody></table></div>}
      </>}
    </section>
  );
}
