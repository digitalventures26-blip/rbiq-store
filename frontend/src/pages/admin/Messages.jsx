import { useEffect, useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { fmtDateTime } from '../../utils/dates';

const TONE = { new: 'bg-brand-orange-light/30 text-brand-navy', read: 'bg-slate-100 text-slate-600', replied: 'bg-green-50 text-brand-green' };

export default function Messages() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [reload, setReload] = useState(0);
  const [message, setMessage] = useState('');

  const qs = new URLSearchParams({ page: String(page), limit: '20', r: String(reload) });
  if (status) qs.set('status', status);
  const { data, meta, loading, error } = useFetch(`/admin/messages?${qs}`);
  useEffect(() => { document.title = 'Admin – Messages'; }, []);

  const mark = async (m, next) => {
    setMessage('');
    try {
      await api.put(`/admin/messages/${m._id}`, { status: next });
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update the message.');
    }
  };
  const remove = async (m) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await api.delete(`/admin/messages/${m._id}`);
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete the message.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold sm:text-3xl">Messages</h1><p className="text-sm text-slate-500">From the Contact Us form. {meta?.unread ? <strong className="text-brand-navy">{meta.unread} new</strong> : 'No new messages.'}</p></div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold" aria-label="Filter by status">
          <option value="">All</option><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option>
        </select>
      </div>
      {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}
      {loading && <Skeleton className="h-40" />}
      {error && <EmptyState title="Could not load messages" message={error} />}
      {data && !data.length && <EmptyState title="No messages" message="Messages sent from the Contact Us page appear here." />}

      <div className="space-y-4">
        {data?.map((m) => (
          <article key={m._id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-brand-navy">{m.subject || 'No subject'}</p>
                <p className="text-sm text-slate-600">{m.name} · <a href={`mailto:${m.email}`} className="text-brand-blue hover:underline">{m.email}</a>{m.phone && ` · +91 ${m.phone}`}</p>
                <p className="text-xs text-slate-400">{fmtDateTime(m.createdAt)}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TONE[m.status]}`}>{m.status}</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{m.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-sm">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message to RBIQ'}`)}`} onClick={() => m.status !== 'replied' && mark(m, 'replied')} className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline"><Mail className="h-4 w-4" />Reply by email</a>
              {m.status !== 'read' && <button onClick={() => mark(m, 'read')} className="font-semibold text-slate-600 hover:underline">Mark as read</button>}
              {m.status !== 'new' && <button onClick={() => mark(m, 'new')} className="font-semibold text-slate-600 hover:underline">Mark as new</button>}
              <button onClick={() => remove(m)} className="ml-auto inline-flex items-center gap-1 font-semibold text-red-500 hover:underline"><Trash2 className="h-4 w-4" />Delete</button>
            </div>
          </article>
        ))}
      </div>
      <Pagination page={page} pages={meta?.pages} onChange={setPage} />
    </div>
  );
}