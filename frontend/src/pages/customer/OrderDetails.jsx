import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/emptyState';
import PageLoader from '../../components/common/PageLoader';
import OrderTimeline from '../../components/orders/OrderTimeline';
import StatusBadge from '../../components/orders/StatusBadge';
import { fmtDate, fmtDateTime } from '../../utils/dates';
import { inr } from '../../utils/format';

export default function OrderDetails() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(`/orders/${id}`);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: '', error: false });

  useEffect(() => { document.title = 'Order details – RBIQ'; }, []);
  useEffect(() => { if (data) setOrder(data); }, [data]);

  if (loading || (!order && !error)) return <PageLoader />;
  if (error || !order) return <div className="container-page py-16"><EmptyState title="Order not found" message={error} /></div>;

  const a = order.deliveryAddressSnapshot;
  const s = order.shipment || {};
  const paid = order.paymentStatus === 'paid';

  const cancel = async () => {
    const ok = window.confirm(`Cancel order ${order.orderNumber}?${paid ? ' Our team will refund your payment.' : ''}`);
    if (!ok) return;
    setBusy(true);
    setMessage({ text: '', error: false });
    try {
      const res = await api.post(`/orders/${id}/cancel`, { reason: 'Cancelled by customer' });
      setOrder(res.data.data);
      setMessage({ text: paid ? 'Your order was cancelled. Our team will process your refund.' : 'Your order was cancelled.', error: false });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Could not cancel the order.', error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page max-w-5xl py-8 sm:py-10">
      <Link to="/account/orders" className="text-sm font-semibold text-brand-blue hover:underline">← All orders</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Order {order.orderNumber}</h1>
          <p className="text-sm text-slate-500">Placed on {fmtDateTime(order.createdAt)}</p>
        </div>
        <div className="flex gap-2"><StatusBadge order={order} /><StatusBadge payment={order.paymentStatus} /></div>
      </div>

      {message.text && <p className={`mt-4 rounded-2xl p-3 text-sm ${message.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`} role="status">{message.text}</p>}
      {order.paymentStatus === 'refund_pending' && <p className="mt-4 rounded-2xl bg-brand-orange-light/20 p-3 text-sm text-brand-navy">Your refund is being processed by our team.</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="text-lg font-bold">Tracking</h2>
            <div className="mt-4"><OrderTimeline order={order} /></div>
            {(s.courierPartner || s.trackingNumber || s.expectedDelivery) && (
              <dl className="mt-5 space-y-1 rounded-2xl bg-brand-mist p-4 text-sm">
                {s.courierPartner && <div className="flex gap-2"><dt className="font-bold text-brand-navy">Courier:</dt><dd>{s.courierPartner}</dd></div>}
                {s.trackingNumber && (
                  <div className="flex gap-2"><dt className="font-bold text-brand-navy">Tracking number:</dt>
                    <dd>{s.trackingUrl ? <a href={s.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">{s.trackingNumber}</a> : s.trackingNumber}</dd></div>
                )}
                {s.expectedDelivery && <div className="flex gap-2"><dt className="font-bold text-brand-navy">Expected delivery:</dt><dd>{fmtDate(s.expectedDelivery)}</dd></div>}
              </dl>
            )}
            {order.canCancel && (
              <button onClick={cancel} disabled={busy} className="btn mt-5 border-2 border-red-300 text-red-600 hover:bg-red-50">{busy ? 'Cancelling…' : 'Cancel this order'}</button>
            )}
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Items</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {order.items.map((l) => (
                <li key={String(l.productId)} className="flex items-center gap-3 py-3">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}</span>
                  <div className="min-w-0 flex-1"><Link to={`/product/${l.slug}`} className="block truncate font-semibold hover:text-brand-blue">{l.name}</Link><p className="text-xs text-slate-500">{inr(l.unitPrice)} × {l.quantity}</p></div>
                  <p className="font-bold">{inr(l.lineTotal)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card space-y-1 p-5 text-sm">
            <h2 className="mb-2 text-lg font-bold">Payment summary</h2>
            <div className="flex justify-between"><span>Subtotal</span><span>{inr(order.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{order.deliveryCharge ? inr(order.deliveryCharge) : 'Free'}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-brand-green"><span>Discount {order.couponCode && `(${order.couponCode})`}</span><span>−{inr(order.discount)}</span></div>}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold text-brand-navy"><span>Total</span><span>{inr(order.totalAmount)}</span></div>
          </section>
          {a?.street && (
            <section className="card p-5 text-sm">
              <h2 className="mb-2 text-lg font-bold">Delivery address</h2>
              <p className="font-semibold">{a.fullName}</p>
              <p>{[a.houseNumber, a.street, a.area].filter(Boolean).join(', ')}</p>
              <p>{a.city}, {a.state} – {a.pinCode}</p>
              <p className="mt-1 text-slate-500">Mobile: +91 {a.mobileNumber}</p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}