import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { inr } from '../../utils/format';

export default function Products() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [reload, setReload] = useState(0);
  const [message, setMessage] = useState('');

  const qs = new URLSearchParams({ page: String(page), limit: '20', r: String(reload) });
  if (status) qs.set('status', status);
  if (search) qs.set('search', search);
  const { data, meta, loading, error } = useFetch(`/admin/products?${qs}`);

  useEffect(() => { document.title = 'Admin – Products'; }, []);

  const submitSearch = (e) => { e.preventDefault(); setPage(1); setSearch(searchText.trim()); };

  const togglePublish = async (p) => {
    setMessage('');
    try {
      await api.put(`/admin/products/${p._id}`, { status: p.status === 'published' ? 'draft' : 'published' });
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update the product.');
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setMessage('');
    try {
      await api.delete(`/admin/products/${p._id}`);
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete the product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Products</h1>
        <Link to="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" />Add product</Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <form onSubmit={submitSearch} className="flex flex-1 gap-2">
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search by name or SKU…" className="w-full min-w-[12rem] rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm outline-none focus:border-brand-blue" />
          <button className="btn-navy !px-5 !py-2.5">Search</button>
        </form>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold" aria-label="Filter by status">
          <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
        </select>
      </div>

      {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}
      {loading && <Skeleton className="h-64" />}
      {error && <EmptyState title="Could not load products" message={error} />}
      {data && !data.length && <EmptyState title="No products found" message="Add a product, or change the search and filters." />}

      {data?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-mist text-xs uppercase text-slate-500"><tr><th className="p-3">Product</th><th className="p-3">Categories</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="p-3"><div className="flex items-center gap-3">
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</span>
                    <div className="min-w-0"><p className="max-w-[16rem] truncate font-semibold">{p.name}{p.featured && <span className="ml-2 rounded-full bg-brand-orange-light/30 px-2 py-0.5 text-[10px] font-bold text-brand-navy">Featured</span>}</p><p className="text-xs text-slate-400">{p.sku || 'No SKU'}</p></div></div></td>
                  <td className="p-3 text-xs text-slate-500">{p.categoryIds?.map((c) => c.name).join(', ')}</td>
                  <td className="p-3 whitespace-nowrap">{inr(p.effectivePrice)}{p.discountPrice ? <span className="ml-1 text-xs text-slate-400 line-through">{inr(p.sellingPrice)}</span> : null}</td>
                  <td className={`p-3 font-semibold ${p.stockQuantity === 0 && p.deliveryType !== 'digital' ? 'text-red-500' : ''}`}>{p.stockQuantity}</td>
                  <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.status === 'published' ? 'bg-green-50 text-brand-green' : 'bg-slate-100 text-slate-500'}`}>{p.status}</span></td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button onClick={() => togglePublish(p)} className="rounded-full p-2 text-slate-500 hover:bg-brand-mist" aria-label={p.status === 'published' ? 'Unpublish' : 'Publish'} title={p.status === 'published' ? 'Unpublish' : 'Publish'}>{p.status === 'published' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                    <Link to={`/admin/products/${p._id}`} className="inline-block rounded-full p-2 text-brand-blue hover:bg-brand-mist" aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></Link>
                    <button onClick={() => remove(p)} className="rounded-full p-2 text-red-500 hover:bg-red-50" aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={meta?.pages} onChange={setPage} />
    </div>
  );
}