import { useState } from 'react';
import { Upload, Trash2, Copy } from 'lucide-react';
import api, { errorText } from '../services/api.js';
import { Empty, LoadError, Modal, Pager, Skeleton, Title, useLoad, useUI } from './ui.jsx';

export function MediaLibrary({ onSelect }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const { toast, confirm } = useUI();
  const { data, loading, error, reload } = useLoad(() => api.get('/media', { params: { page, q } }), [page, q]);

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    setBusy(true);
    try { await api.post('/media', form); toast('Upload complete'); setPage(1); reload(); } catch (err) { toast(errorText(err), 'error'); }
    setBusy(false);
  };
  const saveAlt = async (m, alt) => {
    if (alt === m.alt) return;
    try { await api.patch(`/media/${m._id}`, { alt }); m.alt = alt; toast('Alt text saved'); } catch (err) { toast(errorText(err), 'error'); }
  };
  const remove = async (m) => {
    if (!(await confirm(`Delete "${m.originalName}" permanently?`))) return;
    try { await api.delete(`/media/${m._id}`); toast('Image deleted'); reload(); } catch (err) { toast(errorText(err), 'error'); }
  };
  const copy = (url) => navigator.clipboard.writeText(new URL(url, window.location.origin).href).then(() => toast('URL copied'), () => toast('Could not copy', 'error'));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search by name or alt text" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search media" />
        <label className="abtn-dark cursor-pointer"><Upload size={16} />{busy ? 'Uploading…' : 'Upload images'}<input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple disabled={busy} onChange={upload} /></label>
      </div>
      {data?.provider === 'local' && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Cloudinary is not configured, so images are stored on this server’s disk. Set the Cloudinary variables before deploying to a host with temporary storage.</p>}
      {loading && !data ? <Skeleton /> : error ? <LoadError error={error} reload={reload} /> : !data.items.length ? <Empty text="No images yet. Upload your first one." /> : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {data.items.map((m) => (
            <div key={m._id} className="acard !p-2">
              <button type="button" className="block w-full" onClick={() => (onSelect ? onSelect(m) : window.open(m.url, '_blank', 'noopener'))} aria-label={onSelect ? `Select ${m.originalName}` : `Preview ${m.originalName}`}><img src={m.url.replace('-w1600', '-w480')} alt={m.alt} loading="lazy" className="aspect-square w-full rounded-lg bg-mint object-cover" /></button>
              <p className="mt-2 truncate text-xs" title={m.originalName}>{m.originalName} · {m.width}×{m.height}</p>
              <input className="input mt-1 !px-2 !py-1 !text-xs" defaultValue={m.alt} placeholder="Alt text" aria-label="Alt text" onBlur={(e) => saveAlt(m, e.target.value)} />
              <div className="mt-2 flex gap-1">
                {onSelect && <button type="button" className="abtn-dark !py-1 !text-xs" onClick={() => onSelect(m)}>Select</button>}
                <button type="button" className="abtn-light !px-2 !py-1" onClick={() => copy(m.url)} aria-label="Copy image URL"><Copy size={14} /></button>
                <button type="button" className="abtn-light !px-2 !py-1 text-red-700" onClick={() => remove(m)} aria-label="Delete image"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onPage={setPage} />}
    </div>
  );
}
export const PickerModal = ({ onClose, onSelect }) => <Modal title="Media library" wide onClose={onClose}><MediaLibrary onSelect={(m) => { onSelect(m); onClose(); }} /></Modal>;
export default function MediaPage() { return <><Title text="Media Library" /><MediaLibrary /></>; }
