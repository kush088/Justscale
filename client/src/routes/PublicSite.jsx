import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import * as Pages from '../pages/index.jsx';
import api, { errorText } from '../services/api.js';
import { applyHead } from '../utils/head.js';

const clean = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

export default function PublicSite({ initial }) {
  const { pathname, search, hash } = useLocation();
  const key = clean(pathname) + search;
  const [global, setGlobal] = useState(initial?.global);
  const [view, setView] = useState(initial ? { key: clean(initial.url.split('?')[0]) + (initial.url.includes('?') ? initial.url.slice(initial.url.indexOf('?')) : ''), ...initial.page } : null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    const wasFirst = first.current;
    first.current = false;
    if (view?.key === key) { if (!wasFirst) window.scrollTo(0, 0); return undefined; }
    let live = true;
    setError('');
    const params = { ...Object.fromEntries(new URLSearchParams(search)), path: clean(pathname) };
    Promise.all([api.get('/public/page', { params }), global ? null : api.get('/public/global')])
      .then(([page, g]) => {
        if (!live) return;
        if (g) setGlobal(g.data);
        setView({ key, ...page.data });
        applyHead(page.data.head);
        if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
      })
      .catch((e) => live && setError(errorText(e)));
    return () => { live = false; };
  }, [key, retry]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!global || !view) {
    return <div className="p-10 text-center">{error ? <><p>{error}</p><button className="btn-light mt-4" onClick={() => setRetry(retry + 1)}>Retry</button></> : <p role="status">Loading…</p>}</div>;
  }
  const Page = Pages[view.route] || Pages.notfound;
  return (
    <PublicLayout global={global}>
      {view.key !== key && !error && <div className="fixed inset-x-0 top-0 z-[60] h-1 animate-pulse bg-forest" role="progressbar" aria-label="Loading page" />}
      {error && <div role="alert" className="fixed inset-x-0 bottom-0 z-[60] bg-red-700 p-3 text-center text-sm text-white">{error} <button className="underline" onClick={() => setRetry(retry + 1)}>Retry</button></div>}
      <Page key={view.key} data={view.data} global={global} />
    </PublicLayout>
  );
}
