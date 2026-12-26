import { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import RichText from './RichText.jsx';
import { PickerModal } from './Media.jsx';
import api from '../services/api.js';
import { useLoad } from './ui.jsx';
import Icon, { ICONS } from '../components/Icon.jsx';

const move = (list, i, d) => { const n = [...list]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; };

export function ImageInput({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && <img src={value} alt="" className="h-16 w-24 rounded-lg bg-mint object-cover" />}
      <button type="button" className="abtn-light" onClick={() => setOpen(true)}>{value ? 'Change image' : 'Select or upload'}</button>
      {value && <button type="button" className="text-sm text-red-700 underline" onClick={() => onChange('')}>Remove</button>}
      {open && <PickerModal onClose={() => setOpen(false)} onSelect={(m) => onChange(m.url)} />}
    </div>
  );
}

function Gallery({ value = [], onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      {value.map((url, i) => <div key={url} className="relative"><img src={url} alt="" className="h-20 w-28 rounded-lg object-cover" /><button type="button" aria-label="Remove image" className="absolute -right-1 -top-1 rounded-full bg-red-700 p-1 text-white" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={12} /></button></div>)}
      <button type="button" className="abtn-light h-20" onClick={() => setOpen(true)}><Plus size={16} />Add image</button>
      {open && <PickerModal onClose={() => setOpen(false)} onSelect={(m) => !value.includes(m.url) && onChange([...value, m.url])} />}
    </div>
  );
}

/* Repeatable rows of objects: FAQs, metrics, steps, links, sections. */
export function Repeater({ value = [], onChange, columns, fixed }) {
  const set = (i, k, v) => onChange(value.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="flex items-start gap-2 rounded-xl bg-paper p-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            {columns.map(([k, label, type]) => {
              if (type === 'readonly') return <span key={k} className="self-center text-sm font-medium capitalize">{row[k]}</span>;
              if (type === 'checkbox') return <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={row[k] !== false} onChange={(e) => set(i, k, e.target.checked)} />{label}</label>;
              if (type === 'icon') return <IconSelect key={k} value={row[k]} onChange={(v) => set(i, k, v)} />;
              const P = { className: 'input !text-xs', placeholder: label, 'aria-label': label, value: row[k] || '', onChange: (e) => set(i, k, e.target.value) };
              return type === 'textarea' ? <textarea key={k} rows="2" {...P} className="input !text-xs sm:col-span-2" /> : <input key={k} {...P} />;
            })}
          </div>
          <button type="button" aria-label="Move up" disabled={!i} className="disabled:opacity-20" onClick={() => onChange(move(value, i, -1))}><ArrowUp size={16} /></button>
          <button type="button" aria-label="Move down" disabled={i === value.length - 1} className="disabled:opacity-20" onClick={() => onChange(move(value, i, 1))}><ArrowDown size={16} /></button>
          {!fixed && <button type="button" aria-label="Remove row" className="text-red-700" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={16} /></button>}
        </div>
      ))}
      {!fixed && <button type="button" className="abtn-light" onClick={() => onChange([...value, {}])}><Plus size={14} />Add</button>}
    </div>
  );
}

const IconSelect = ({ value = 'Sparkles', onChange }) => (
  <div className="flex items-center gap-2"><Icon name={value} size={20} /><select className="input !text-xs" aria-label="Icon" value={value} onChange={(e) => onChange(e.target.value)}>{Object.keys(ICONS).map((k) => <option key={k}>{k}</option>)}</select></div>
);

function RefSelect({ resource, value, onChange, multi }) {
  const { data } = useLoad(() => api.get(`/${resource}`, { params: { admin: 1, limit: 200 } }), [resource]);
  const items = data?.items || [];
  const label = (x) => x.name || x.title || x.clientName;
  const id = (v) => v?._id || v;
  if (multi) {
    const ids = (value || []).map(id);
    return items.length ? <div className="flex flex-wrap gap-3">{items.map((x) => <label key={x._id} className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={ids.includes(x._id)} onChange={(e) => onChange(e.target.checked ? [...ids, x._id] : ids.filter((i) => i !== x._id))} />{label(x)}</label>)}</div> : <p className="text-sm text-ink/60">None yet. Create them under {resource}.</p>;
  }
  return <select className="input" value={id(value) || ''} onChange={(e) => onChange(e.target.value)}><option value="">None</option>{items.map((x) => <option key={x._id} value={x._id}>{label(x)}</option>)}</select>;
}

const toLocal = (d) => { if (!d) return ''; const x = new Date(d); return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

export function FieldInput({ field, value, onChange, id }) {
  const t = field.type || 'text';
  if (t === 'textarea') return <textarea id={id} rows={field.rows || 3} className="input" value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  if (t === 'richtext') return <RichText value={value || ''} onChange={onChange} />;
  if (t === 'image') return <ImageInput value={value} onChange={onChange} />;
  if (t === 'images') return <Gallery value={value} onChange={onChange} />;
  if (t === 'list') return <textarea id={id} rows="4" className="input" placeholder="One item per line" value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} />;
  if (t === 'repeater') return <Repeater value={value} onChange={onChange} columns={field.columns} fixed={field.fixed} />;
  if (t === 'icon') return <IconSelect value={value} onChange={onChange} />;
  if (t === 'select') return <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{field.options.map((o) => <option key={o} value={o}>{o || 'Not set'}</option>)}</select>;
  if (t === 'ref') return <RefSelect resource={field.resource} value={value} onChange={onChange} />;
  if (t === 'refs') return <RefSelect resource={field.resource} value={value} onChange={onChange} multi />;
  if (t === 'checkbox') return <label className="flex items-center gap-2 text-sm"><input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{field.hint || 'Yes'}</label>;
  if (t === 'datetime') return <input id={id} type="datetime-local" className="input" value={toLocal(value)} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : '')} />;
  return <input id={id} type={t === 'number' ? 'number' : t} min={field.min} max={field.max} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
}

export const Field = ({ field, value, onChange, error }) => (
  <div className={field.half ? '' : 'md:col-span-2'}>
    <label className="label" htmlFor={`f-${field.name}`}>{field.label}{field.required && ' *'}</label>
    <FieldInput id={`f-${field.name}`} field={field} value={value} onChange={onChange} />
    {field.help && <p className="mt-1 text-xs text-ink/50">{field.help}</p>}
    {error && <p className="err">{error}</p>}
  </div>
);
