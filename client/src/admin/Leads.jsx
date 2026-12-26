import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Trash2 } from 'lucide-react';
import api, { errorText } from '../services/api.js';
import { Empty, LoadError, Modal, Pager, Skeleton, Title, useLoad, useUI } from './ui.jsx';
import { formatDate } from '../utils/images.js';

const STATUSES = ['New', 'Contacted', 'Follow-up', 'Proposal Sent', 'Converted', 'Closed'];

export default function Leads({ base, title, onRead }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [lead, setLead] = useState(null);
  const [params, setParams] = useSearchParams();
  const { toast, confirm } = useUI();
  const { data, loading, error, reload } = useLoad(() => api.get(`/${base}`, { params: { page, q, status } }), [base, page, q, status]);

  const open = async (id) => { try { setLead((await api.get(`/${base}/${id}`)).data.item); reload(); onRead(); } catch (e) { toast(errorText(e), 'error'); } };
  const openId = params.get('open');
  useEffect(() => { if (openId) { open(openId); setParams({}, { replace: true }); } }, [openId]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    try { await api.patch(`/${base}/${lead._id}`, { status: lead.status, notes: lead.notes }); toast('Lead updated'); setLead(null); reload(); } catch (e) { toast(errorText(e), 'error'); }
  };
  const remove = async (id) => {
    if (!(await confirm('Delete this lead permanently?'))) return;
    try { await api.delete(`/${base}/${id}`); toast('Lead deleted'); setLead(null); reload(); onRead(); } catch (e) { toast(errorText(e), 'error'); }
  };

  return (
    <>
      <Title text={title}><a className="abtn-light" href={`/api/${base}/export?${new URLSearchParams({ q, status })}`}><Download size={16} />Export CSV</a></Title>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search name, email, website" aria-label="Search leads" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="input max-w-[12rem]" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {loading && !data ? <Skeleton /> : error ? <LoadError error={error} reload={reload} /> : !data.items.length ? <Empty text="No leads yet." /> : (
        <div className="acard overflow-x-auto !p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-paper"><tr>{['Name', 'Email', 'Service', 'Submitted', 'Status', ''].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
            <tbody>{data.items.map((l) => (
              <tr key={l._id} className={`border-t border-forest/5 ${l.read ? '' : 'bg-mint/40 font-semibold'}`}>
                <td className="p-3"><button className="text-left underline" onClick={() => open(l._id)}>{l.name}</button>{!l.read && <span className="ml-2 text-xs text-forest">Unread</span>}</td>
                <td className="p-3">{l.email}</td><td className="p-3">{l.service || '—'}</td><td className="p-3">{formatDate(l.createdAt)}</td><td className="p-3">{l.status}</td>
                <td className="p-3 text-right"><button className="text-red-700" aria-label="Delete lead" onClick={() => remove(l._id)}><Trash2 size={16} /></button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onPage={setPage} />}
      {lead && (
        <Modal title={lead.name} onClose={() => setLead(null)}>
          <dl className="grid grid-cols-[7rem_1fr] gap-2 text-sm">
            {[['Email', lead.email], ['Phone', lead.phone], ['Website', lead.website], ['Business', lead.business], ['Service', lead.service], ['Submitted', new Date(lead.createdAt).toLocaleString()], ['Message', lead.message]].filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-ink/50">{k}</dt><dd className="whitespace-pre-wrap break-words">{k === 'Email' ? <a className="underline" href={`mailto:${v}`}>{v}</a> : v}</dd></div>)}
          </dl>
          <label className="label mt-4" htmlFor="ls">Lead status</label>
          <select id="ls" className="input" value={lead.status} onChange={(e) => setLead({ ...lead, status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <label className="label mt-3" htmlFor="ln">Internal notes</label>
          <textarea id="ln" rows="4" className="input" value={lead.notes || ''} onChange={(e) => setLead({ ...lead, notes: e.target.value })} />
          <div className="mt-4 flex justify-between"><button className="abtn-light text-red-700" onClick={() => remove(lead._id)}>Delete</button><button className="abtn-dark" onClick={save}>Save changes</button></div>
        </Modal>
      )}
    </>
  );
}
