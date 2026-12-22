import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { fmtDate } from '../../utils/dates';
import { inr } from '../../utils/format';

export default function Customers() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');

  const qs = new URLSearchParams({ page: String(page), limit: '20' });
  if (status) qs.set('status', status);
  if (search) qs.set('search', search);
  const { data, meta, loading, error } = useFetch(`/admin/customers?${qs}`);
  useEffect(() => { document.title = 'Admin – Customers'; }, []);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold sm:text-3xl">Customers</h1><p className="text-sm text-slate-500">Personal details are visible to administrators only.</p></div>
      <div className="flex flex-wrap gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(searchText.trim()); }} className="flex flex-1 gap-2">
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search name, email or phone…" className="w-full min-w-[12rem] rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm outline-none focus:border-brand-blue" />
          <button className="btn-navy !px-5 !py-2.5">Search</button>
        </form>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold" aria-label="Filter by status">
          <option value="">All customers</option><option value="active">Active</option><option value="blocked">Blocked</option>
        </select>
      </div>

      {loading && <Skeleton className="h-64" />}
      {error && <EmptyState title="Could not load customers" message={error} />}
      {data && !data.length && <EmptyState title="No customers found" message="Customers appear here after they log in to the store." />}
      {data?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-mist text-xs uppercase text-slate-500"><tr><th className="p-3">Customer</th><th className="p-3">Contact</th><th className="p-3">Orders</th><th className="p-3">Spent</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((c) => (
                <tr key={c._id}>
                  <td className="p-3 font-semibold">{c.fullName || '—'}</td>
                  <td className="p-3 text-xs text-slate-600"><p>{c.email}</p><p>{c.phone}</p></td>
                  <td className="p-3">{c.orders}</td>
                  <td className="whitespace-nowrap p-3">{inr(c.spent)}</td>
                  <td className="whitespace-nowrap p-3 text-xs text-slate-500">{fmtDate(c.createdAt)}</td>
                  <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.status === 'active' ? 'bg-green-50 text-brand-green' : 'bg-red-50 text-red-600'}`}>{c.status}</span></td>
                  <td className="p-3 text-right"><Link to={`/admin/customers/${c._id}`} className="btn-secondary !px-4 !py-1.5">View</Link></td>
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