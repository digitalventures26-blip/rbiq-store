import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { fmtDate } from '../../utils/dates';

export default function Posts() {
  const [reload, setReload] = useState(0);
  const { data, loading, error } = useFetch(`/admin/posts?r=${reload}`);
  const [message, setMessage] = useState('');
  useEffect(() => { document.title = 'Admin – Blog'; }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete the post "${p.title}"? This cannot be undone.`)) return;
    setMessage('');
    try {
      await api.delete(`/admin/posts/${p._id}`);
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete the post.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Blog posts</h1>
        <Link to="/admin/posts/new" className="btn-primary"><Plus className="h-4 w-4" />New post</Link>
      </div>
      {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}
      {loading && <Skeleton className="h-40" />}
      {error && <EmptyState title="Could not load posts" message={error} />}
      {data && !data.length && <EmptyState title="No posts yet" message="Write your first article." />}
      {data?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-mist text-xs uppercase text-slate-500"><tr><th className="p-3">Post</th><th className="p-3">Status</th><th className="p-3">Published</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="p-3"><div className="flex items-center gap-3">
                    <span className="h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{p.coverImage && <img src={p.coverImage} alt="" className="h-full w-full object-cover" />}</span>
                    <div><p className="font-semibold">{p.title}</p><p className="text-xs text-slate-400">/blog/{p.slug}</p></div></div></td>
                  <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.status === 'published' ? 'bg-green-50 text-brand-green' : 'bg-slate-100 text-slate-500'}`}>{p.status}</span></td>
                  <td className="p-3 text-xs text-slate-500">{p.publishedAt ? fmtDate(p.publishedAt) : '—'}</td>
                  <td className="p-3 text-right">
                    <Link to={`/admin/posts/${p._id}`} className="inline-block rounded-full p-2 text-brand-blue hover:bg-brand-mist" aria-label={`Edit ${p.title}`}><Pencil className="h-4 w-4" /></Link>
                    <button onClick={() => remove(p)} className="rounded-full p-2 text-red-500 hover:bg-red-50" aria-label={`Delete ${p.title}`}><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}