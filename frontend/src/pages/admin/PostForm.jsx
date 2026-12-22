import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import ImageUploader from '../../components/admin/ImageUploader';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/emptyState';
import RichText from '../../components/common/RichText';

const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';
const label = 'mb-1 block text-sm font-semibold text-brand-navy';
const blank = { title: '', excerpt: '', content: '', coverImage: '', tagsText: '', status: 'draft' };

export default function PostForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(id ? `/admin/posts/${id}` : null);
  const [form, setForm] = useState(blank);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { document.title = id ? 'Admin – Edit post' : 'Admin – New post'; }, [id]);
  useEffect(() => {
    if (data) setForm({ title: data.title || '', excerpt: data.excerpt || '', content: data.content || '', coverImage: data.coverImage || '', tagsText: (data.tags || []).join(', '), status: data.status || 'draft' });
  }, [data]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!form.title.trim()) return setMessage('Please enter a title.');
    if (!form.content.trim()) return setMessage('Please write the article text.');
    setSaving(true);
    const payload = { ...form, tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean) };
    delete payload.tagsText;
    try {
      if (id) await api.put(`/admin/posts/${id}`, payload);
      else await api.post('/admin/posts', payload);
      navigate('/admin/posts');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save the post.');
      setSaving(false);
    }
    return undefined;
  };

  if (id && loading) return <PageLoader />;
  if (id && error) return <EmptyState title="Could not load this post" message={error} />;

  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/posts" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue"><ArrowLeft className="h-4 w-4" />All posts</Link>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{id ? 'Edit post' : 'New post'}</h1>
        </div>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save post'}</button>
      </div>
      {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}

      <section className="card space-y-4 p-5">
        <div><label className={label}>Title *</label><input className={input} value={form.title} onChange={set('title')} maxLength={200} /></div>
        <div><label className={label}>Short summary (shown on the blog list)</label><textarea rows={2} className={input} value={form.excerpt} onChange={set('excerpt')} maxLength={400} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label}>Tags (comma separated)</label><input className={input} value={form.tagsText} onChange={set('tagsText')} placeholder="learning, memory" /></div>
          <div><label className={label}>Status</label><select className={input} value={form.status} onChange={set('status')}><option value="draft">Draft (hidden)</option><option value="published">Published</option></select></div>
        </div>
        <div><label className={`${label} mb-2`}>Cover image</label>
          <ImageUploader images={form.coverImage ? [form.coverImage] : []} onChange={(arr) => setForm((f) => ({ ...f, coverImage: arr[arr.length - 1] || '' }))} max={1} folder="products" /></div>
      </section>

      <section className="card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Article text *</h2>
          <button type="button" className="text-sm font-semibold text-brand-blue hover:underline" onClick={() => setPreview((p) => !p)}>{preview ? 'Edit' : 'Preview'}</button>
        </div>
        {preview ? <div className="min-h-[20rem] rounded-xl border border-slate-200 p-4"><RichText text={form.content} /></div> : (
          <textarea rows={20} className={`${input} font-mono`} value={form.content} onChange={set('content')} maxLength={50000} />
        )}
        <p className="text-xs text-slate-400">Formatting: <code># Heading</code>, <code>## Subheading</code>, <code>- bullet</code>, <code>1. numbered</code>, <code>**bold**</code>, <code>[label](https://link)</code>. Leave a blank line between paragraphs. HTML is not allowed.</p>
      </section>
      <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save post'}</button>
    </form>
  );
}