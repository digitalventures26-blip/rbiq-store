import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '../../services/api';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';
import RequireVerifiedPhone from '../../components/auth/RequireVerifiedPhone';
import AddressForm from '../../components/address/AddressForm';
import AddressCard from '../../components/address/AddressCard';
import CartLoadError from '../../components/common/CartLoadError';
import EmptyState from '../../components/common/emptyState';
import PageLoader from '../../components/common/PageLoader';
import { errorText, listAddresses, saveAddress } from '../../services/addressService';
import { inr } from '../../utils/format';

function CheckoutContent() {
  const { user } = useAuth();
  const { items, itemCount, loading: cartLoading, loadError: cartError, reload: reloadCart } = useCart();

  const [addresses, setAddresses] = useState(null);
  const [addressError, setAddressError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, address = editing
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Saved addresses: pick the default one automatically.
  const loadAddresses = useCallback(async (selectId) => {
    try {
      const list = await listAddresses();
      setAddresses(list);
      setAddressError('');
      const chosen = list.find((a) => a._id === selectId) || list.find((a) => a.isDefault) || list[0];
      setSelectedId(chosen ? chosen._id : '');
      if (!list.length) setEditing({});
    } catch {
      setAddresses((current) => current || []);
      setAddressError('Could not load your saved addresses.');
    }
  }, []);

  useEffect(() => {
    loadAddresses('');
  }, [loadAddresses]);

  // The server re-checks the cart, delivery charge (for the selected address) and coupon every time anything changes.
  const signature = items.map((i) => `${i.productId}:${i.quantity}`).join(',');
  useEffect(() => {
    if (cartLoading || !itemCount) {
      setQuote(null);
      return undefined;
    }
    let cancelled = false;
    setBusy(true);
    setError('');
    api
      .post('/checkout/quote', { couponCode: coupon, addressId: selectedId })
      .then((res) => !cancelled && setQuote(res.data.data))
      .catch((err) => !cancelled && setError(errorText(err, 'Could not prepare your order. Please try again.')))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [cartLoading, itemCount, signature, coupon, selectedId]);

  const onSaveAddress = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      const saved = await saveAddress(editing._id, payload);
      setEditing(null);
      await loadAddresses(saved._id);
    } catch (err) {
      setFormError(errorText(err, 'Could not save the address.'));
    } finally {
      setSaving(false);
    }
  };

  if (cartLoading || addresses === null) return <PageLoader />;
  if (cartError) return <CartLoadError message={cartError} onRetry={reloadCart} />;
  if (!itemCount) {
    return (
      <div>
        <EmptyState title="Your cart is empty" message="Add some flashcards before checking out." />
        <div className="mt-6 text-center"><Link to="/our-products" className="btn-primary">Continue shopping</Link></div>
      </div>
    );
  }

  const s = quote?.summary;
  const needsDelivery = quote ? quote.needsDelivery : true;
  const address = quote?.address;
  const verifiedMobile = (user?.phoneNumber || '').replace(/^\+91/, '');
  const addressOk = !needsDelivery || Boolean(address);
  const deliveryOk = !s || s.delivery.available;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <section className="card p-5">
          <h2 className="text-lg font-bold">1. Your items</h2>
          {error && <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <ul className="mt-4 divide-y divide-slate-100">
            {(quote?.items || items).map((l) => (
              <li key={l.productId} className="flex items-center gap-3 py-3">
                <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-mist">{l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{l.name}</p>
                  <p className="text-xs text-slate-500">{inr(l.unitPrice)} × {l.quantity}</p>
                  {l.problem && <p className="text-xs font-semibold text-red-600">{l.problem}</p>}
                </div>
                <p className="font-bold">{inr(l.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <Link to="/cart" className="mt-2 inline-block text-sm font-semibold text-brand-blue hover:underline">Edit cart</Link>
        </section>

        {needsDelivery && (
          <section className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">2. Delivery address</h2>
              {!editing && addresses.length > 0 && (
                <button className="btn-secondary !px-4 !py-2" onClick={() => { setFormError(''); setEditing({}); }}><Plus className="h-4 w-4" />Add new address</button>
              )}
            </div>

            {addressError && (
              <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">
                {addressError} <button className="font-semibold underline" onClick={() => loadAddresses(selectedId)}>Try again</button>
              </p>
            )}

            {editing ? (
              <div className="mt-4">
                <AddressForm
                  initial={editing}
                  defaultName={user?.displayName || ''}
                  defaultMobile={verifiedMobile}
                  onSave={onSaveAddress}
                  onCancel={() => (addresses.length ? setEditing(null) : null)}
                  saving={saving}
                  error={formError}
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <AddressCard key={a._id} address={a} selectable selected={a._id === selectedId} onSelect={(x) => setSelectedId(x._id)} onEdit={(x) => { setFormError(''); setEditing(x); }} />
                ))}
              </div>
            )}
          </section>
        )}

        <section className="card p-5">
          <h2 className="text-lg font-bold">Have a coupon?</h2>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); setCoupon(couponInput.trim()); }}>
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Enter coupon code" maxLength={30}
                   className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm uppercase outline-none focus:border-brand-blue" />
            <button className="btn-navy !px-5 !py-2.5">Apply</button>
            {coupon && <button type="button" className="btn-secondary !px-4 !py-2.5" onClick={() => { setCoupon(''); setCouponInput(''); }}>Remove</button>}
          </form>
          {s?.couponError && <p className="mt-2 text-sm text-red-600" role="alert">{s.couponError}</p>}
          {s?.couponCode && !s.couponError && <p className="mt-2 text-sm font-semibold text-brand-green" role="status">Coupon {s.couponCode} applied: you save {inr(s.discount)}.</p>}
        </section>

        {s && addressOk && !editing && (
          <section className="card border-brand-blue/30 p-5">
            <h2 className="text-lg font-bold">3. Confirm your order</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {needsDelivery && address && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Delivering to</p>
                  <p className="mt-1 font-semibold">{address.fullName}</p>
                  <p className="text-sm text-slate-600">{[address.houseNumber, address.street, address.area].filter(Boolean).join(', ')}</p>
                  <p className="text-sm text-slate-600">{address.city}, {address.state} – {address.pinCode}</p>
                  <button className="mt-2 text-sm font-semibold text-brand-blue hover:underline" onClick={() => { setFormError(''); setEditing(address); }}>Edit address</button>
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Contact</p>
                <p className="mt-1 font-semibold">{address?.fullName || user?.displayName || 'Your account'}</p>
                <p className="text-sm text-slate-600">+91 {address?.mobileNumber || verifiedMobile}</p>
              </div>
            </div>
            {!deliveryOk && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-700" role="alert">{s.delivery.note}</p>}
            <p className="mt-4 text-sm text-slate-500">Secure payment with Razorpay (UPI, cards, net banking) is added in the next stage.</p>
            <button className="btn-primary mt-3" disabled>Pay {inr(s.total)}</button>
          </section>
        )}
      </div>

      <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold">Order summary</h2>
        {!s ? <p className="text-sm text-slate-500">{busy ? 'Calculating…' : 'Summary unavailable.'}</p> : (
          <>
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(s.subtotal)}</span></div>
            <div className="flex justify-between text-sm">
              <span>Delivery</span>
              <span>{!needsDelivery ? '—' : !address ? 'Choose address' : s.delivery.free ? 'Free' : inr(s.delivery.charge)}</span>
            </div>
            {s.discount > 0 && <div className="flex justify-between text-sm text-brand-green"><span>Discount</span><span>−{inr(s.discount)}</span></div>}
            <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold text-brand-navy"><span>Total payable</span><span>{inr(s.total)}</span></div>
            {s.hasProblems && <p className="text-xs font-semibold text-red-600">Some items need attention. Please review your cart.</p>}
          </>
        )}
      </aside>
    </div>
  );
}

export default function Checkout() {
  useEffect(() => {
    document.title = 'Checkout – RBIQ';
  }, []);

  const steps = ['Items', 'Delivery address', 'Confirm', 'Payment'];
  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-extrabold">Checkout</h1>
      <ol className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
        {steps.map((label, i) => (
          <li key={label} className={`rounded-full px-4 py-1.5 ${i < 3 ? 'bg-brand-blue text-white' : 'bg-brand-mist text-slate-500'}`}>{i + 1}. {label}</li>
        ))}
      </ol>
      <div className="mt-6">
        <RequireVerifiedPhone>
          <CheckoutContent />
        </RequireVerifiedPhone>
      </div>
    </div>
  );
}