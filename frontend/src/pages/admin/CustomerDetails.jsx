import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/emptyState';
import PageLoader from '../../components/common/PageLoader';
import StatusBadge from '../../components/orders/StatusBadge';
import { fmtDate, fmtDateTime } from '../../utils/dates';
import { inr } from '../../utils/format';

export default function CustomerDetails() {
  const { id } = useParams();
  const [reload, setReload] = useState(0);
  const { data, loading, error } = useFetch(`/admin/customers/${id}?r=${reload}`);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { document.title = 'Admin – Customer'; }, []);
  if (loading && !data) return <PageLoader />;
  if (error || !data) return <EmptyState title="Could not load this customer" message={error} />;

  const { customer, orders } = data;
  const blocked = customer.status === 'blocked';

  const toggle = async () => {
    const ok = window.confirm(blocked ? 'Allow this customer to log in again?' : 'Block this customer? They will not be able to use their account.');
    if (!ok) return;
    setBusy(true);
    setMessage('');
    try {
      await api.put(`/admin/customers/${id}/status`, { status: blocked ? 'active' : 'blocked' });
      setReload((r) => r + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update the customer.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to="/admin/customers" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue"><ArrowLeft className="h-4 w-4" />All customers</Link>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{customer.fullName || customer.email || customer.phone}</h1>
      </div>
      {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}

      <section className="card p-5 text-sm">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="font-bold text-brand-navy">Email</dt><dd>{customer.email || '—'} {customer.email && (customer.emailVerified ? '(verified)' : '(not verified)')}</dd></div>
          <div><dt className="font-bold text-brand-navy">Phone</dt><dd>{customer.phone || '—'} {customer.phone && (customer.phoneVerified ? '(verified)' : '')}</dd></div>
          <div><dt className="font-bold text-brand-navy">Joined</dt><dd>{fmtDate(customer.createdAt)}</dd></div>
          <div><dt className="font-bold text-brand-navy">Last login</dt><dd>{fmtDateTime(customer.lastLoginAt) || '—'}</dd></div>
        </dl>
        <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${blocked ? 'bg-red-50 text-red-600' : 'bg-green-50 text-brand-green'}`}>{customer.status}</span>
          <button onClick={toggle} disabled={busy} className={`text-sm font-semibold hover:underline ${blocked ? 'text-brand-blue' : 'text-red-600'}`}>{blocked ? 'Unblock customer' : 'Block customer'}</button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-bold">Order history</h2>
        {!orders.length ? <p className="mt-2 text-sm text-slate-400">No orders yet.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-400"><tr><th className="py-2 pr-3">Order</th><th className="pr-3">Date</th><th className="pr-3">Items</th><th className="pr-3">Total</th><th className="pr-3">Payment</th><th>Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-2 pr-3"><Link to={`/admin/orders/${o._id}`} className="font-semibold text-brand-blue hover:underline">{o.orderNumber}</Link></td>
                    <td className="pr-3 text-xs text-slate-500">{fmtDate(o.createdAt)}</td>
                    <td className="max-w-[14rem] truncate pr-3 text-xs text-slate-600">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td>
                    <td className="pr-3">{inr(o.totalAmount)}</td>
                    <td className="pr-3"><StatusBadge payment={o.paymentStatus} /></td>
                    <td><StatusBadge order={o} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}