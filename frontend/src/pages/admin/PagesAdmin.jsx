import { useEffect, useState } from 'react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import RichText from '../../components/common/RichText';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { fmtDate } from '../../utils/dates';

const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';

export default function PagesAdmin() {
  const { data: pages, loading, error } = useFetch('/admin/pages');
  const [slug, setSlug] = useState('');
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', error: false });

  useEffect(() => { document.title = 'Admin – Pages'; }, []);

  const open = async (s) => {
    setSlug(s);
    setPreview(false);
    setMsg({ text: '', error: false });
    try {
      const res = await api.get(`/admin/pages/${s}`);
      const p = res.data.data;
      setForm({ title: p.title, content: p.content || '', status: p.status });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Could not open the page.', error: true });
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ text: '', error: false });
    try {
      await api.put(`/admin/pages/${slug}`, form);
      setMsg({ text: 'Saved. The change is live on the website.', error: false });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Could not save.', error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold sm:text-3xl">Pages</h1><p className="text-sm text-slate-500">Edit the text of About Us, FAQ, Contact and the policy pages.</p></div>
      {loading && <Skeleton className="h-40" />}
      {error && <EmptyState title="Could not load pages" message={error} />}
      {pages && !pages.length && <EmptyState title="No pages yet" message="In the backend folder, run: npm run seed:pages" />}

      {pages?.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <ul className="card h-fit divide-y divide-slate-100 overflow-hidden">
            {pages.map((p) => (
              <li key={p.slug}>
                <button onClick={() => open(p.slug)} className={`w-full px-4 py-3 text-left text-sm transition hover:bg-brand-mist ${slug === p.slug ? 'bg-brand-blue/10 font-bold text-brand-blue' : ''}`}>
                  <span className="block">{p.title}</span>
                  <span className="text-xs text-slate-400">/{p.slug} · {p.status} · {fmtDate(p.updatedAt)}</span>
                </button>
              </li>
            ))}
          </ul>

          {!form ? <EmptyState title="Choose a page" message="Pick a page from the list to edit it." /> : (
            <form onSubmit={save} className="card space-y-4 p-5">
              {msg.text && <p className={`rounded-2xl p-3 text-sm ${msg.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`} role="status">{msg.text}</p>}
              <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
                <div><label className="mb-1 block text-sm font-semibold">Title</label><input className={input} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} maxLength={200} /></div>
                <div><label className="mb-1 block text-sm font-semibold">Status</label>
                  <select className={input} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}><option value="published">Published</option><option value="draft">Draft (hidden)</option></select></div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-sm font-semibold">Content</label>
                  <button type="button" className="text-sm font-semibold text-brand-blue hover:underline" onClick={() => setPreview((p) => !p)}>{preview ? 'Edit' : 'Preview'}</button>
                </div>
                {preview ? <div className="min-h-[18rem] rounded-xl border border-slate-200 p-4"><RichText text={form.content} /></div> : (
                  <textarea rows={18} className={`${input} font-mono`} value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} maxLength={50000} />
                )}
                <p className="mt-2 text-xs text-slate-400">Formatting: <code># Heading</code>, <code>## Subheading</code>, <code>- bullet</code>, <code>1. numbered</code>, <code>**bold**</code>, <code>[label](https://link)</code>. For the FAQ, each <code>## Question</code> becomes a dropdown. Leave a blank line between paragraphs.</p>
              </div>
              <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save page'}</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}