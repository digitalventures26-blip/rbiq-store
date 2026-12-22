import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import StatusBadge from '../../components/orders/StatusBadge';
import { fmtDate } from '../../utils/dates';
import { inr } from '../../utils/format';

export default function MyOrders() {
  const { data, loading, error } = useFetch('/orders');
  useEffect(() => { document.title = 'My orders – RBIQ'; }, []);

  return (
    <div className="container-page max-w-4xl py-8 sm:py-10">
      <h1 className="text-3xl font-extrabold">My orders</h1>
      <div className="mt-6 space-y-4">
        {loading && <Skeleton className="h-32" />}
        {error && <EmptyState title="Could not load your orders" message={error} />}
        {data && !data.length && (
          <div>
            <EmptyState title="No orders yet" message="When you place an order, you can track it here." />
            <div className="mt-6 text-center"><Link to="/our-products" className="btn-primary">Start shopping</Link></div>
          </div>
        )}
        {data?.map((o) => (
          <Link key={o._id} to={`/account/orders/${o._id}`} className="card block p-5 transition hover:-translate-y-0.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-brand-navy">{o.orderNumber}</p>
                <p className="text-xs text-slate-500">Placed on {fmtDate(o.createdAt)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2"><StatusBadge order={o} /><StatusBadge payment={o.paymentStatus} /></div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex -space-x-3">
                {o.items.slice(0, 4).map((i) => (
                  <span key={String(i.productId)} className="h-12 w-12 overflow-hidden rounded-xl border-2 border-white bg-brand-mist">{i.image && <img src={i.image} alt="" className="h-full w-full object-cover" />}</span>
                ))}
              </div>
              <p className="min-w-0 flex-1 truncate text-sm text-slate-600">{o.items.map((i) => i.name).join(', ')}</p>
              <p className="font-extrabold text-brand-navy">{inr(o.totalAmount)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}