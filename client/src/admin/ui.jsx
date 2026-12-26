import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { X, Inbox } from 'lucide-react';

const Ctx = createContext(null);
export const useUI = () => useContext(Ctx);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [ask, setAsk] = useState(null);
  const toast = useCallback((text, type = 'success') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  const confirm = useCallback((message) => new Promise((resolve) => setAsk({ message, resolve })), []);
  const close = (v) => { ask.resolve(v); setAsk(null); };
  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] space-y-2" aria-live="polite">{toasts.map((t) => <div key={t.id} className={`max-w-sm rounded-xl px-4 py-3 text-sm text-white shadow-soft ${t.type === 'error' ? 'bg-red-700' : 'bg-forest'}`}>{t.text}</div>)}</div>
      {ask && <Modal title="Please confirm" onClose={() => close(false)}><p className="text-sm">{ask.message}</p><div className="mt-6 flex justify-end gap-2"><button className="abtn-light" onClick={() => close(false)}>Cancel</button><button className="abtn bg-red-700 text-white" autoFocus onClick={() => close(true)}>Confirm</button></div></Modal>}
    </Ctx.Provider>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 ${wide ? 'max-w-4xl' : 'max-w-lg'}`}>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button type="button" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
        {children}
      </div>
    </div>
  );
}

export const Skeleton = ({ rows = 5 }) => <div className="animate-pulse space-y-3" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-12 rounded-xl bg-mint/70" />)}</div>;
export const Empty = ({ text, children }) => <div className="acard py-14 text-center text-ink/60"><Inbox className="mx-auto mb-3" /><p>{text}</p>{children}</div>;
export const Pager = ({ page, pages, onPage }) => (pages > 1 ? (
  <div className="mt-4 flex items-center justify-end gap-3 text-sm"><button className="abtn-light" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button><span>Page {page} of {pages}</span><button className="abtn-light" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button></div>
) : null);
export const Title = ({ text, children }) => <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold">{text}</h1><div className="flex flex-wrap gap-2">{children}</div></div>;
export const Status = ({ value }) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${value === 'published' ? 'bg-mint text-forest' : value === 'scheduled' ? 'bg-sky-100 text-sky-800' : value === 'unpublished' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'}`}>{value}</span>;

export function useLoad(fn, deps) {
  const [state, set] = useState({ data: null, error: '', loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    set((s) => ({ ...s, loading: true, error: '' }));
    fn().then((r) => live && set({ data: r.data, error: '', loading: false }))
      .catch((e) => live && set({ data: null, error: e.response?.data?.message || 'Could not load data', loading: false }));
    return () => { live = false; };
  }, [...deps, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload: () => setTick((t) => t + 1) };
}
export const LoadError = ({ error, reload }) => <div className="acard text-center text-red-700"><p>{error}</p><button className="abtn-light mt-3" onClick={reload}>Try again</button></div>;
