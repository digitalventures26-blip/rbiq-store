import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/emptyState';

const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';
const label = 'mb-1 block text-sm font-semibold text-brand-navy';

const CANCELLABLE = [
  ['placed', 'Order placed'], ['payment_confirmed', 'Payment confirmed'], ['processing', 'Processing'],
  ['packed', 'Packed'], ['shipped', 'Shipped'], ['out_for_delivery', 'Out for delivery'],
];

const toForm = (s) => ({
  enabled: s.delivery.enabled,
  standardCharge: s.delivery.standardCharge ?? 0,
  freeDeliveryAbove: s.delivery.freeDeliveryAbove ?? '',
  zones: (s.delivery.zones || []).map((z) => ({ name: z.name, states: (z.states || []).join(', '), pinPrefixes: (z.pinPrefixes || []).join(', '), charge: z.charge })),
  unavailableStates: (s.delivery.unavailableStates || []).join(', '),
  unavailablePinCodes: (s.delivery.unavailablePinCodes || []).join(', '),
  cancellable: s.orders.cancellableStatuses || [],
  expiry: s.orders.unpaidOrderExpiryMinutes ?? 30,
});

export default function Settings() {
  const { data, loading, error } = useFetch('/admin/settings');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', error: false });

  useEffect(() => { document.title = 'Admin – Settings'; }, []);
  useEffect(() => { if (data) setForm(toForm(data)); }, [data]);

  if (loading) return <PageLoader />;
  if (error || !form) return <EmptyState title="Could not load settings" message={error} />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setZone = (i, key, value) => setForm((f) => ({ ...f, zones: f.zones.map((z, idx) => (idx === i ? { ...z, [key]: value } : z)) }));
  const toggleStatus = (s) =>
    setForm((f) => ({ ...f, cancellable: f.cancellable.includes(s) ? f.cancellable.filter((x) => x !== s) : [...f.cancellable, s] }));

  const save = async (e) => {
    e.preventDefault();
    setMessage({ text: '', error: false });
    setSaving(true);
    try {
      await api.put('/admin/settings', {
        delivery: {
          enabled: form.enabled,
          standardCharge: form.standardCharge === '' ? 0 : form.standardCharge,
          freeDeliveryAbove: form.freeDeliveryAbove,
          zones: form.zones.map((z) => ({ name: z.name, states: z.states, pinPrefixes: z.pinPrefixes, charge: z.charge === '' ? 0 : z.charge })),
          unavailableStates: form.unavailableStates,
          unavailablePinCodes: form.unavailablePinCodes,
        },
        orders: { cancellableStatuses: form.cancellable, unpaidOrderExpiryMinutes: form.expiry },
      });
      setMessage({ text: 'Settings saved.', error: false });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Could not save settings.', error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Store settings</h1>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
      </div>
      {message.text && <p className={`rounded-2xl p-3 text-sm ${message.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`} role="status">{message.text}</p>}

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Delivery charges</h2>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-brand-blue" checked={form.enabled} onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))} />
          Delivery is available (untick to pause all physical deliveries)
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label}>Standard delivery charge (₹)</label><input type="number" min="0" step="0.01" className={input} value={form.standardCharge} onChange={set('standardCharge')} /></div>
          <div><label className={label}>Free delivery on orders of (₹) or more</label><input type="number" min="0" step="0.01" className={input} value={form.freeDeliveryAbove} onChange={set('freeDeliveryAbove')} placeholder="Leave empty for no free delivery" /></div>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <div><h2 className="text-lg font-bold">Location-based charges (optional)</h2><p className="text-sm text-slate-500">The first matching zone replaces the standard charge. Free delivery above still applies.</p></div>
          <button type="button" className="btn-secondary !px-4 !py-2" onClick={() => setForm((f) => ({ ...f, zones: [...f.zones, { name: '', states: '', pinPrefixes: '', charge: 0 }] }))}><Plus className="h-4 w-4" />Add zone</button>
        </div>
        {form.zones.length === 0 && <p className="text-sm text-slate-400">No zones yet. The standard charge applies everywhere.</p>}
        {form.zones.map((z, i) => (
          <div key={i} className="grid gap-3 rounded-2xl bg-brand-mist p-4 sm:grid-cols-[1fr_1fr_1fr_8rem_auto]">
            <div><label className={label}>Zone name</label><input className={input} value={z.name} onChange={(e) => setZone(i, 'name', e.target.value)} placeholder="e.g. Local" /></div>
            <div><label className={label}>States (comma separated)</label><input className={input} value={z.states} onChange={(e) => setZone(i, 'states', e.target.value)} placeholder="Puducherry, Tamil Nadu" /></div>
            <div><label className={label}>PIN starts with</label><input className={input} value={z.pinPrefixes} onChange={(e) => setZone(i, 'pinPrefixes', e.target.value)} placeholder="605, 600" /></div>
            <div><label className={label}>Charge (₹)</label><input type="number" min="0" step="0.01" className={input} value={z.charge} onChange={(e) => setZone(i, 'charge', e.target.value)} /></div>
            <button type="button" aria-label="Remove zone" className="self-end rounded-full p-2.5 text-red-500 hover:bg-red-50" onClick={() => setForm((f) => ({ ...f, zones: f.zones.filter((_, idx) => idx !== i) }))}><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Areas we do not deliver to</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label}>States (comma separated)</label><input className={input} value={form.unavailableStates} onChange={set('unavailableStates')} /></div>
          <div><label className={label}>PIN codes (6 digits, comma separated)</label><input className={input} value={form.unavailablePinCodes} onChange={set('unavailablePinCodes')} /></div>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Order cancellation</h2>
        <p className="text-sm text-slate-500">Customers can cancel an order only while it is in one of these stages.</p>
        <div className="flex flex-wrap gap-3">
          {CANCELLABLE.map(([value, text]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="h-4 w-4 accent-brand-blue" checked={form.cancellable.includes(value)} onChange={() => toggleStatus(value)} />{text}
            </label>
          ))}
        </div>
        <div className="max-w-xs"><label className={label}>Release unpaid orders after (minutes)</label><input type="number" min="5" max="1440" className={input} value={form.expiry} onChange={set('expiry')} /></div>
      </section>

      <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
    </form>
  );
}