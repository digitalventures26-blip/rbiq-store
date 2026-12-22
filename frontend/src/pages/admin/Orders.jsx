import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import StatusBadge from '../../components/orders/StatusBadge';
import { ORDER_LABELS, PAYMENT_LABELS } from '../../utils/orderStatus';
import { fmtDate } from '../../utils/dates';
import { inr } from '../../utils/format';

const DELIVERY_STATUSES = ['payment_confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery'];
const sel = 'rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold';

// mode="orders": every order.  mode="deliveries": paid orders that still need packing or shipping.
export default function Orders({ mode = 'orders' }) {
  const deliveries = mode === 'deliveries';
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', payment: '', from: '', to: '' });
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = deliveries ? 'Admin – Deliveries' : 'Admin – Orders';
    setPage(1);
    setFilters({ status: '', payment: '', from: '', to: '' });
  }, [deliveries]);

  const qs = new URLSearchParams({ page: String(page), limit: '20' });
  if (deliveries) qs.set('queue', 'delivery');
  if (filters.status) qs.set('status', filters.status);
  if (!deliveries && filters.payment) qs.set('payment', filters.payment);
  if (filters.from) qs.set('from', filters.from);
  if (filters.to) qs.set('to', filters.to);
  if (search) qs.set('search', search);
  const { data, meta, loading, error } = useFetch(`/admin/orders?${qs}`);

  const change = (key) => (e) => { setPage(1); setFilters((f) => ({ ...f, [key]: e.target.value })); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{deliveries ? 'Deliveries' : 'Orders'}</h1>
        <p className="text-sm text-slate-500">{deliveries ? 'Paid orders that still need packing, shipping or delivery.' : 'All customer orders.'}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(searchText.trim()); }} className="flex flex-1 gap-2">
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Order number, name, phone, email, PIN…" className="w-full min-w-[12rem] rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm outline-none focus:border-brand-blue" />
          <button className="btn-navy !px-5 !py-2.5">Search</button>
        </form>
        <select value={filters.status} onChange={change('status')} className={sel} aria-label="Order status">
          <option value="">All statuses</option>
          {(deliveries ? DELIVERY_STATUSES : Object.keys(ORDER_LABELS)).map((s) => <option key={s} value={s}>{ORDER_LABELS[s]}</option>)}
        </select>
        {!deliveries && (
          <select value={filters.payment} onChange={change('payment')} className={sel} aria-label="Payment status">
            <option value="">All payments</option>
            {Object.keys(PAYMENT_LABELS).map((s) => <option key={s} value={s}>{PAYMENT_LABELS[s]}</option>)}
          </select>
        )}
        <input type="date" value={filters.from} onChange={change('from')} className={sel} aria-label="From date" />
        <input type="date" value={filters.to} onChange={change('to')} className={sel} aria-label="To date" />
      </div>

      {loading && <Skeleton className="h-64" />}
      {error && <EmptyState title="Could not load orders" message={error} />}
      {data && !data.length && <EmptyState title="No orders found" message="Change the filters, or wait for new orders." />}

      {data?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-mist text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Order</th><th className="p-3">Customer</th>
                {!deliveries && <th className="p-3">Products</th>}
                {!deliveries && <th className="p-3">Amount</th>}
                {!deliveries && <th className="p-3">Payment</th>}
                <th className="p-3">Status</th>
                <th className="p-3">{deliveries ? 'Courier / tracking' : 'Delivery address'}</th>
                <th className="p-3">Date</th><th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              {data.map((o) => {
                const a = o.deliveryAddressSnapshot || {};
                return (
                  <tr key={o._id}>
                    <td className="p-3 font-semibold text-brand-navy">{o.orderNumber}</td>
                    <td className="p-3"><p className="font-semibold">{o.contact?.name}</p><p className="text-xs text-slate-500">{o.contact?.phone}</p>{!deliveries && <p className="text-xs text-slate-500">{o.contact?.email}</p>}</td>
                    {!deliveries && <td className="max-w-[14rem] p-3 text-xs text-slate-600">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td>}
                    {!deliveries && <td className="whitespace-nowrap p-3 font-semibold">{inr(o.totalAmount)}</td>}
                    {!deliveries && <td className="p-3"><StatusBadge payment={o.paymentStatus} />{o.paymentId && <p className="mt-1 break-all text-[10px] text-slate-400">{o.paymentId}</p>}</td>}
                    <td className="p-3"><StatusBadge order={o} /></td>
                    <td className="max-w-[14rem] p-3 text-xs text-slate-600">
                      {deliveries ? (
                        <>
                          <p>{o.shipment?.courierPartner || <span className="text-brand-orange">Not assigned</span>}</p>
                          <p>{o.shipment?.trackingNumber || ''}</p>
                          <p className="mt-1 text-slate-400">{a.city}, {a.state} – {a.pinCode}</p>
                        </>
                      ) : (
                        <p>{[a.houseNumber, a.street, a.area].filter(Boolean).join(', ')}, {a.city}, {a.state} – {a.pinCode}</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap p-3 text-xs text-slate-500">{fmtDate(o.createdAt)}</td>
                    <td className="p-3 text-right"><Link to={`/admin/orders/${o._id}`} className="btn-secondary !px-4 !py-1.5">{deliveries ? 'Manage' : 'View'}</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={meta?.pages} onChange={setPage} />
    </div>
  );
}