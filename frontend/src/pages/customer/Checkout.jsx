import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import useCart from '../../hooks/useCart';
import RequireVerifiedPhone from '../../components/auth/RequireVerifiedPhone';
import EmptyState from '../../components/common/emptyState';
import PageLoader from '../../components/common/PageLoader';
import { inr } from '../../utils/format';

const steps = ['Review order', 'Delivery address', 'Payment'];

function CheckoutContent() {
  const { items, itemCount, loading: cartLoading } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Re-checks everything on the server whenever the cart or coupon changes.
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
      .post('/checkout/quote', { couponCode: coupon })
      .then((res) => !cancelled && setQuote(res.data.data))
      .catch((err) => !cancelled && setError(err.response?.data?.message || 'Could not prepare your order. Please try again.'))
      .finally(() => !cancelled && setBusy(false));
    return () => {
      cancelled = true;
    };
  }, [cartLoading, itemCount, signature, coupon]);

  if (cartLoading) return <PageLoader />;
  if (!itemCount) {
    return (
      <div>
        <EmptyState title="Your cart is empty" message="Add some flashcards before checking out." />
        <div className="mt-6 text-center"><Link to="/our-products" className="btn-primary">Continue shopping</Link></div>
      </div>
    );
  }

  const s = quote?.summary;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <section className="card p-5">
          <h2 className="text-lg font-bold">1. Review your order</h2>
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

        <section className="card p-5">
          <h2 className="text-lg font-bold">2. Delivery address and 3. Payment</h2>
          <p className="mt-2 text-sm text-slate-500">Choosing or adding a delivery address, and paying securely with Razorpay, are added in the next steps of the build.</p>
          <button className="btn-primary mt-4" disabled>Continue to delivery address</button>
        </section>
      </div>

      <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold">Order summary</h2>
        {!s ? <p className="text-sm text-slate-500">{busy ? 'Calculating…' : 'Summary unavailable.'}</p> : (
          <>
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(s.subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span>Delivery</span><span>{s.delivery.free ? 'Free' : inr(s.delivery.charge)}</span></div>
            {s.discount > 0 && <div className="flex justify-between text-sm text-brand-green"><span>Discount</span><span>−{inr(s.discount)}</span></div>}
            <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold text-brand-navy"><span>Total</span><span>{inr(s.total)}</span></div>
            <p className="text-xs text-slate-500">Delivery is confirmed once you choose your address.</p>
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

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-extrabold">Checkout</h1>
      <ol className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
        {steps.map((label, i) => (
          <li key={label} className={`rounded-full px-4 py-1.5 ${i === 0 ? 'bg-brand-blue text-white' : 'bg-brand-mist text-slate-500'}`}>{i + 1}. {label}</li>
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