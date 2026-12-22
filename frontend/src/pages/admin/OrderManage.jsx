import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/emptyState';
import PageLoader from '../../components/common/PageLoader';
import StatusBadge from '../../components/orders/StatusBadge';
import OrderTimeline from '../../components/orders/OrderTimeline';
import { ORDER_LABELS } from '../../utils/orderStatus';
import { fmtDateTime } from '../../utils/dates';
import { inr } from '../../utils/format';

const FLOW = ['payment_confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const COURIERS = ['India Post', 'DTDC', 'Delhivery', 'Blue Dart', 'Professional Couriers', 'XpressBees', 'Ecom Express', 'Shadowfax'];
const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';
const label = 'mb-1 block text-sm font-semibold text-brand-navy';

export default function OrderManage() {
  const { id } = useParams();
  const [reload, setReload] = useState(0);
  const { data, loading, error } = useFetch(`/admin/orders/${id}?r=${reload}`);
  const [status, setStatus] = useState({ value: '', note: '' });
  const [ship, setShip] = useState({ courierPartner: '', trackingNumber: '', trackingUrl: '', expectedDelivery: '' });
  const [noteText, setNoteText] = useState('');
  const [msg, setMsg] = useState({ text: '', error: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = 'Admin – Order'; }, []);
  useEffect(() => {
    if (!data) return;
    const s = data.order.shipment || {};
    setShip({
      courierPartner: s.courierPartner || '', trackingNumber: s.trackingNumber || '', trackingUrl: s.trackingUrl || '',
      expectedDelivery: s.expectedDelivery ? String(s.expectedDelivery).slice(0, 10) : '',
    });
    setStatus({ value: '', note: '' });
  }, [data]);

  if (loading && !data) return <PageLoader />;
  if (error || !data) return <EmptyState title="Could not load this order" message={error} />;

  const { order, customer, payments } = data;
  const a = order.deliveryAddressSnapshot || {};
  const idx = FLOW.indexOf(order.orderStatus);
  const canProcess = order.paymentStatus === 'paid' && order.orderStatus !== 'cancelled';
  const next = canProcess ? FLOW.filter((_, i) => i > idx) : [];
  const canCancel = !['cancelled', 'delivered'].includes(order.orderStatus);

  const act = async (fn, okText) => {
    setBusy(true);
    setMsg({ text: '', error: false });
    try {
      await fn();
      setMsg({ text: okText, error: false });
      setReload((r) => r + 1);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Something went wrong.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const updateStatus = (e) => {
    e.preventDefault();
    if (!status.value) return setMsg({ text: 'Choose the new status.', error: true });
    return act(() => api.put(`/admin/orders/${id}/status`, { status: status.value, note: status.note, courierPartner: ship.courierPartner, trackingNumber: ship.trackingNumber }), 'Status updated. The customer now sees it.');
  };
  const cancelOrder = () => {
    const reason = window.prompt('Reason for cancelling this order (shown to the customer):', 'Cancelled by the store');
    if (reason === null) return;
    act(() => api.put(`/admin/orders/${id}/status`, { status: 'cancelled', note: reason }), 'Order cancelled and stock returned.');
  };
  const saveShipment = (e) => {
    e.preventDefault();
    act(() => api.put(`/admin/orders/${id}/shipment`, ship), 'Shipment details saved.');
  };
  const addNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    act(async () => { await api.post(`/admin/orders/${id}/notes`, { note: noteText }); setNoteText(''); }, 'Note added.');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue"><ArrowLeft className="h-4 w-4" />All orders</Link>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-2xl font-extrabold sm:text-3xl">Order {order.orderNumber}</h1><p className="text-sm text-slate-500">Placed {fmtDateTime(order.createdAt)}</p></div>
          <div className="flex gap-2"><StatusBadge order={order} /><StatusBadge payment={order.paymentStatus} /></div>
        </div>
      </div>
      {msg.text && <p className={`rounded-2xl p-3 text-sm ${msg.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`} role="status">{msg.text}</p>}
      {order.paymentStatus === 'refund_pending' && <p className="rounded-2xl bg-brand-orange-light/20 p-3 text-sm text-brand-navy">This order was paid and then cancelled. Issue the refund from the Razorpay dashboard.</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="text-lg font-bold">Update status</h2>
            {next.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">{order.orderStatus === 'cancelled' ? 'This order is cancelled.' : order.orderStatus === 'delivered' ? 'This order is delivered.' : 'Status can be changed once the order is paid.'}</p>
            ) : (
              <form onSubmit={updateStatus} className="mt-3 grid gap-3 sm:grid-cols-[14rem_1fr_auto]">
                <div><label className={label}>New status</label>
                  <select className={input} value={status.value} onChange={(e) => setStatus((s) => ({ ...s, value: e.target.value }))}>
                    <option value="">Choose…</option>{next.map((s) => <option key={s} value={s}>{ORDER_LABELS[s]}</option>)}
                  </select></div>
                <div><label className={label}>Message to customer (optional)</label><input className={input} maxLength={500} value={status.note} onChange={(e) => setStatus((s) => ({ ...s, note: e.target.value }))} placeholder="e.g. Handed over to the courier" /></div>
                <button className="btn-primary self-end" disabled={busy}>Update</button>
              </form>
            )}
            <p className="mt-2 text-xs text-slate-400">Orders move forward only. From “Shipped” onwards, a courier and tracking number are required (fill them in below).</p>
            {canCancel && <button onClick={cancelOrder} disabled={busy} className="mt-3 text-sm font-semibold text-red-600 hover:underline">Cancel this order…</button>}
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Courier and tracking</h2>
            <form onSubmit={saveShipment} className="mt-3 grid gap-4 sm:grid-cols-2">
              <div><label className={label}>Courier partner</label><input list="couriers" className={input} value={ship.courierPartner} onChange={(e) => setShip((s) => ({ ...s, courierPartner: e.target.value }))} maxLength={80} /><datalist id="couriers">{COURIERS.map((c) => <option key={c} value={c} />)}</datalist></div>
              <div><label className={label}>Tracking number</label><input className={input} value={ship.trackingNumber} onChange={(e) => setShip((s) => ({ ...s, trackingNumber: e.target.value }))} maxLength={80} /></div>
              <div><label className={label}>Tracking link (optional, https://)</label><input className={input} value={ship.trackingUrl} onChange={(e) => setShip((s) => ({ ...s, trackingUrl: e.target.value }))} /></div>
              <div><label className={label}>Expected delivery date (optional)</label><input type="date" className={input} value={ship.expectedDelivery} onChange={(e) => setShip((s) => ({ ...s, expectedDelivery: e.target.value }))} /></div>
              <div className="sm:col-span-2"><button className="btn-navy" disabled={busy || order.paymentStatus !== 'paid'}>Save shipment details</button></div>
            </form>
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Items</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {order.items.map((l) => (
                <li key={String(l.productId)} className="flex items-center gap-3 py-3">
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{l.name}</p><p className="text-xs text-slate-500">{l.sku} · {inr(l.unitPrice)} × {l.quantity}</p></div>
                  <p className="font-bold">{inr(l.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{inr(order.subtotal)}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{inr(order.deliveryCharge)}</span></div>
              {order.discount > 0 && <div className="flex justify-between"><span>Discount {order.couponCode && `(${order.couponCode})`}</span><span>−{inr(order.discount)}</span></div>}
              <div className="flex justify-between text-base font-extrabold text-brand-navy"><span>Total</span><span>{inr(order.totalAmount)}</span></div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Internal notes</h2>
            <p className="text-xs text-slate-400">Only staff can see these. Customers never do.</p>
            <ul className="mt-3 space-y-2">
              {(order.internalNotes || []).map((n, i) => (
                <li key={i} className="rounded-xl bg-brand-mist p-3 text-sm"><p>{n.note}</p><p className="mt-1 text-xs text-slate-400">{n.by?.fullName || n.by?.email || 'Staff'} · {fmtDateTime(n.at)}</p></li>
              ))}
              {!order.internalNotes?.length && <li className="text-sm text-slate-400">No notes yet.</li>}
            </ul>
            <form onSubmit={addNote} className="mt-3 flex gap-2">
              <input className={input} value={noteText} onChange={(e) => setNoteText(e.target.value)} maxLength={1000} placeholder="Add a note…" />
              <button className="btn-navy !px-5" disabled={busy}>Add</button>
            </form>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-5 text-sm">
            <h2 className="mb-2 text-lg font-bold">Customer</h2>
            <p className="font-semibold">{customer?.fullName || order.contact?.name}</p>
            <p>{order.contact?.email}</p>
            <p>{order.contact?.phone}</p>
            {customer && <Link to={`/admin/customers/${order.userId}`} className="mt-2 inline-block font-semibold text-brand-blue hover:underline">View customer</Link>}
          </section>
          <section className="card p-5 text-sm">
            <h2 className="mb-2 text-lg font-bold">Delivery address</h2>
            <p className="font-semibold">{a.fullName}</p>
            <p>{[a.houseNumber, a.street, a.area].filter(Boolean).join(', ')}</p>
            {a.landmark && <p>Near {a.landmark}</p>}
            <p>{a.city}, {a.state} – {a.pinCode}</p>
            <p className="mt-1">Mobile: +91 {a.mobileNumber}</p>
          </section>
          <section className="card p-5 text-sm">
            <h2 className="mb-2 text-lg font-bold">Payment</h2>
            {payments.length === 0 && <p className="text-slate-400">No payment recorded.</p>}
            {payments.map((p) => (
              <div key={p.razorpayPaymentId} className="mb-2 rounded-xl bg-brand-mist p-3">
                <p className="break-all font-semibold">{p.razorpayPaymentId}</p>
                <p className="text-xs text-slate-500">{p.method} · {p.status} · {inr(p.amount / 100)}</p>
                <p className="text-xs text-slate-500">{p.signatureVerified ? 'Signature verified' : 'Verified with Razorpay'}</p>
              </div>
            ))}
          </section>
          <section className="card p-5"><h2 className="mb-3 text-lg font-bold">Timeline</h2><OrderTimeline order={order} /></section>
        </aside>
      </div>
    </div>
  );
}