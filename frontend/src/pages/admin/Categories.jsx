import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import ImageUploader from '../../components/admin/ImageUploader';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';

const blank = { name: '', description: '', image: '', status: 'active', sortOrder: 0 };
const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';

export default function Categories() {
  const [reload, setReload] = useState(0);
  const { data, loading, error } = useFetch(`/admin/categories?r=${reload}`);
  const [form, setForm] = useState(null); // null = form closed
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { document.title = 'Admin – Categories'; }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!form.name.trim()) return setMessage('Please enter a category name.');
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), description: form.description, image: form.image, status: form.status, sortOrder: Number(form.sortOrder) || 0 };
      if (form._id) await api.put(`/admin/categories/${form._id}`, payload);
      else await api.post('/admin/categories', payload);
      setForm(null);
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save the category.');
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete the category "${c.name}"?`)) return;
    setMessage('');
    try {
      await api.delete(`/admin/categories/${c._id}`);
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete the category.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Categories</h1>
        <button className="btn-primary" onClick={() => { setMessage(''); setForm({ ...blank }); }}><Plus className="h-4 w-4" />Add category</button>
      </div>

      {message && !form && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}

      {form && (
        <form onSubmit={save} className="card space-y-4 p-5">
          <h2 className="text-lg font-bold">{form._id ? 'Edit category' : 'New category'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-sm font-semibold">Name *</label><input className={input} value={form.name} onChange={set('name')} maxLength={80} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="mb-1 block text-sm font-semibold">Status</label>
                <select className={input} value={form.status} onChange={set('status')}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
              <div><label className="mb-1 block text-sm font-semibold">Sort order</label><input type="number" className={input} value={form.sortOrder} onChange={set('sortOrder')} /></div>
            </div>
          </div>
          <div><label className="mb-1 block text-sm font-semibold">Description</label><textarea rows={3} className={input} value={form.description || ''} onChange={set('description')} maxLength={1000} /></div>
          <div><label className="mb-2 block text-sm font-semibold">Image</label>
            <ImageUploader images={form.image ? [form.image] : []} onChange={(arr) => setForm((f) => ({ ...f, image: arr[arr.length - 1] || '' }))} max={1} folder="categories" /></div>
          {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}
          <div className="flex gap-3">
            <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save category'}</button>
            <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <Skeleton className="h-40" />}
      {error && <EmptyState title="Could not load categories" message={error} />}
      {data && !data.length && <EmptyState title="No categories yet" message="Add your first category above." />}
      {data?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-mist text-xs uppercase text-slate-500"><tr><th className="p-3">Category</th><th className="p-3">Products</th><th className="p-3">Status</th><th className="p-3">Order</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((c) => (
                <tr key={c._id}>
                  <td className="p-3"><div className="flex items-center gap-3">
                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}</span>
                    <div><p className="font-semibold">{c.name}</p><p className="text-xs text-slate-400">/{c.slug}</p></div></div></td>
                  <td className="p-3">{c.productCount}</td>
                  <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.status === 'active' ? 'bg-green-50 text-brand-green' : 'bg-slate-100 text-slate-500'}`}>{c.status}</span></td>
                  <td className="p-3">{c.sortOrder}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => { setMessage(''); setForm({ ...c }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-full p-2 text-brand-blue hover:bg-brand-mist" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(c)} className="rounded-full p-2 text-red-500 hover:bg-red-50" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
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