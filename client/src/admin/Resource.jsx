import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, ExternalLink } from 'lucide-react';
import { RESOURCES } from './resources.js';
import { Field } from './fields.jsx';
import SeoPanel from './SeoPanel.jsx';
import ArticleView from '../components/ArticleView.jsx';
import api, { errorText } from '../services/api.js';
import { Empty, LoadError, Modal, Pager, Skeleton, Status, Title, useLoad, useUI } from './ui.jsx';
import { formatDate } from '../utils/images.js';

export function ResourceList({ name }) {
  const cfg = RESOURCES[name];
  const [params] = useSearchParams();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState(params.get('q') || '');
  const [status, setStatus] = useState('');
  const { toast, confirm } = useUI();
  const { data, loading, error, reload } = useLoad(() => api.get(`/${name}`, { params: { admin: 1, page, q, status } }), [name, page, q, status]);
  const hasStatus = cfg.columns.some(([k]) => k === 'status');

  const act = async (fn, message) => { try { await fn(); toast(message); reload(); } catch (e) { toast(errorText(e), 'error'); } };
  const remove = async (item) => { if (await confirm(`Delete this ${cfg.one}? This cannot be undone.`)) act(() => api.delete(`/${name}/${item._id}`), 'Deleted'); };
  const reorder = (i, d) => act(async () => {
    const all = (await api.get(`/${name}`, { params: { admin: 1, limit: 200 } })).data.items.map((x) => x._id);
    const at = all.indexOf(data.items[i]._id);
    if (at + d < 0 || at + d >= all.length) return;
    [all[at], all[at + d]] = [all[at + d], all[at]];
    await api.put(`/${name}/reorder`, { ids: all });
  }, 'Order updated');
  const show = (item, key) => {
    if (key === 'status') return <Status value={item.status} />;
    if (key === 'featured') return item.featured ? 'Yes' : '—';
    if (key === 'category') return item.category?.name || '—';
    if (key === 'publishedAt') return formatDate(item.publishedAt) || '—';
    return item[key] || '—';
  };

  return (
    <>
      <Title text={cfg.title}><Link to={`/admin/${name}/new`} className="abtn-dark"><Plus size={16} />Add {cfg.one}</Link></Title>
      {cfg.note && <p className="mb-3 text-sm text-ink/60">{cfg.note}</p>}
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search" aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        {hasStatus && <select className="input max-w-[12rem]" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>{['', 'draft', 'published', 'scheduled', 'unpublished'].map((s) => <option key={s} value={s}>{s || 'All statuses'}</option>)}</select>}
      </div>
      {loading && !data ? <Skeleton /> : error ? <LoadError error={error} reload={reload} /> : !data.items.length ? <Empty text={`No ${cfg.title.toLowerCase()} found.`} /> : (
        <div className="acard overflow-x-auto !p-0">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-paper"><tr>{cfg.columns.map(([, label]) => <th key={label} className="p-3">{label}</th>)}<th className="p-3 text-right">Actions</th></tr></thead>
            <tbody>{data.items.map((item, i) => (
              <tr key={item._id} className="border-t border-forest/5">
                {cfg.columns.map(([key]) => <td key={key} className="max-w-xs truncate p-3">{show(item, key)}</td>)}
                <td className="p-3"><div className="flex justify-end gap-1">
                  {cfg.reorder && !q && !status && <><button className="abtn-light !px-2" aria-label="Move up" onClick={() => reorder(i, -1)}><ArrowUp size={14} /></button><button className="abtn-light !px-2" aria-label="Move down" onClick={() => reorder(i, 1)}><ArrowDown size={14} /></button></>}
                  {hasStatus && <button className="abtn-light !py-1 !text-xs" onClick={() => act(() => api.patch(`/${name}/${item._id}`, { status: item.status === 'published' || item.status === 'scheduled' ? 'unpublished' : 'published' }), 'Status updated')}>{item.status === 'published' || item.status === 'scheduled' ? 'Unpublish' : 'Publish'}</button>}
                  <Link className="abtn-light !px-2" aria-label="Edit" to={`/admin/${name}/${item._id}`}><Pencil size={14} /></Link>
                  <button className="abtn-light !px-2 text-red-700" aria-label="Delete" onClick={() => remove(item)}><Trash2 size={14} /></button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onPage={setPage} />}
    </>
  );
}

const tidy = (values, fields) => {
  const out = { ...values };
  for (const f of fields) {
    if (f.type === 'list') out[f.name] = (out[f.name] || []).map((x) => x.trim()).filter(Boolean);
    if (f.type === 'repeater') out[f.name] = (out[f.name] || []).filter((r) => Object.values(r).some((v) => String(v || '').trim()));
    if (f.type === 'number' && out[f.name] === '') out[f.name] = null;
    if (f.type === 'ref') out[f.name] = out[f.name]?._id || out[f.name] || '';
    if (f.type === 'refs') out[f.name] = (out[f.name] || []).map((x) => x._id || x);
  }
  return out;
};

export function ResourceForm({ name }) {
  const cfg = RESOURCES[name];
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { toast } = useUI();
  const [preview, setPreview] = useState(false);
  const { data, loading, error, reload } = useLoad(() => (isNew ? Promise.resolve({ data: { item: cfg.defaults } }) : api.get(`/${name}/${id}`)), [name, id]);
  const { control, handleSubmit, reset, watch, formState: { isSubmitting, isDirty } } = useForm({ defaultValues: cfg.defaults });
  useEffect(() => { if (data) reset(data.item); }, [data, reset]);
  useEffect(() => {
    const warn = (e) => isDirty && e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const save = async (values) => {
    try {
      const body = tidy(values, cfg.fields);
      const res = isNew ? await api.post(`/${name}`, body) : await api.put(`/${name}/${id}`, body);
      toast('Saved');
      reset(res.data.item);
      if (isNew) navigate(`/admin/${name}/${res.data.item._id}`, { replace: true });
      else reload();
    } catch (e) { toast(errorText(e), 'error'); }
  };
  if (loading && !data) return <Skeleton />;
  if (error) return <LoadError error={error} reload={reload} />;
  const v = watch();
  const html = name === 'blog' ? v.content : name === 'services' ? v.description : ['description', 'challenge', 'strategy', 'results', 'outcome'].map((k) => v[k] || '').join('');

  return (
    <form onSubmit={handleSubmit(save)} noValidate>
      <Title text={isNew ? `New ${cfg.one}` : `Edit ${cfg.one}`}>
        <Link className="abtn-light" to={`/admin/${name}`}>Back</Link>
        {cfg.preview && <button type="button" className="abtn-light" onClick={() => setPreview(true)}><Eye size={16} />Preview</button>}
        {cfg.path && !isNew && v.status === 'published' && <a className="abtn-light" href={cfg.path + v.slug} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} />View live</a>}
        <button className="abtn-dark" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button>
      </Title>
      {cfg.note && <p className="mb-3 text-sm text-ink/60">{cfg.note}</p>}
      <div className="acard grid gap-4 md:grid-cols-2">
        {cfg.fields.map((f) => <Controller key={f.name} name={f.name} control={control} rules={f.required ? { validate: (x) => !!String(x || '').trim() || `${f.label} is required` } : {}} render={({ field, fieldState }) => <Field field={f} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />} />)}
      </div>
      {cfg.seo && <Controller name="seo" control={control} render={({ field }) => <SeoPanel seo={field.value || {}} onChange={field.onChange} path={cfg.path + (v.slug || (v.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'))} fallbackTitle={v.title} fallbackDescription={v.shortDescription || v.excerpt || ''} html={html || ''} image={v.image} imageAlt={v.imageAlt || field.value?.imageAlt || ''} id={isNew ? '' : id} minWords={cfg.minWords} publishedAt={v.publishedAt || (v.status === 'published' ? v.createdAt : null)} updatedAt={v.updatedAt} />} />}
      <div className="mt-4 text-right"><button className="abtn-dark" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button></div>
      {preview && <Modal wide title="Article preview" onClose={() => setPreview(false)}><div className="-mt-24"><ArticleView item={{ ...v, tags: [], category: null, publishedAt: v.publishedAt || new Date(), updatedAt: new Date(), faqs: (v.faqs || []).filter((f) => f.question), authorName: v.authorName || 'JustScale' }} /></div></Modal>}
    </form>
  );
}
