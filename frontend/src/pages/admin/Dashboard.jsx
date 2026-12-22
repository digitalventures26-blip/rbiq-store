import { useEffect } from 'react';
import { CheckCircle2, Clock, IndianRupee, Package, ShoppingBag, Tags, Truck, Users } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import StatCard from '../../components/admin/StatCard';
import Skeleton from '../../components/common/Skeleton';
import EmptyState from '../../components/common/emptyState';
import { inr } from '../../utils/format';

export default function Dashboard() {
  const { data, loading, error } = useFetch('/admin/stats');
  useEffect(() => { document.title = 'Admin – Dashboard'; }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>;
  if (error) return <EmptyState title="Could not load the dashboard" message={error} />;

  const t = data.totals;
  const cards = [
    [Users, 'Customers', t.customers, 'bg-brand-cool'],
    [Package, 'Products', `${t.products} (${t.publishedProducts} live)`, 'bg-brand-warm'],
    [Tags, 'Categories', t.categories, 'bg-gradient-to-br from-brand-purple to-brand-pink'],
    [ShoppingBag, 'Orders', t.orders, 'bg-brand-cool'],
    [CheckCircle2, 'Successful payments', t.successfulPayments, 'bg-gradient-to-br from-brand-green to-brand-teal'],
    [Clock, 'Pending payments', t.pendingPayments, 'bg-brand-warm'],
    [IndianRupee, 'Total revenue', inr(t.revenue), 'bg-gradient-to-br from-brand-green to-brand-teal'],
    [Truck, 'Pending deliveries', t.pendingDeliveries, 'bg-gradient-to-br from-brand-purple to-brand-pink'],
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([icon, label, value, tone]) => <StatCard key={label} icon={icon} label={label} value={value} tone={tone} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-lg font-bold">Recent orders</h2>
          {data.recentOrders.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No orders yet. They will appear here once checkout is live.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-400"><tr><th className="py-2 pr-3">Order</th><th className="pr-3">Customer</th><th className="pr-3">Amount</th><th>Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentOrders.map((o) => (
                    <tr key={o._id}><td className="py-2 pr-3 font-semibold">{o.orderNumber}</td><td className="pr-3">{o.contact?.name}</td><td className="pr-3">{inr(o.totalAmount)}</td><td className="capitalize">{o.orderStatus.replace(/_/g, ' ')}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-5">
          <h2 className="text-lg font-bold">Popular products</h2>
          {data.popularProducts.length === 0 ? <p className="mt-3 text-sm text-slate-500">No products yet.</p> : (
            <ul className="mt-3 divide-y divide-slate-100">
              {data.popularProducts.map((p) => (
                <li key={p._id} className="flex items-center gap-3 py-2">
                  <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.name}</span>
                  <span className="text-xs text-slate-500">{p.salesCount} sold</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5 xl:col-span-2">
          <h2 className="text-lg font-bold">Category performance</h2>
          {data.categoryPerformance.length === 0 ? <p className="mt-3 text-sm text-slate-500">No data yet.</p> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Category</th><th>Products</th><th>Units sold</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {data.categoryPerformance.map((c) => <tr key={c.name}><td className="py-2 font-semibold">{c.name}</td><td>{c.products}</td><td>{c.sales}</td></tr>)}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}