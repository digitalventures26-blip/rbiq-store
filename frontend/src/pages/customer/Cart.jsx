import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Truck } from 'lucide-react';
import useCart from '../../hooks/useCart';
import CartLoadError from '../../components/common/CartLoadError';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { inr } from '../../utils/format';

export default function Cart() {
  const { items, summary, loading, loadError, reload, busy, dropped, setQuantity, remove } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Your cart – RBIQ';
  }, []);

  const run = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="container-page py-10"><Skeleton className="h-64" /></div>;
  }

  if (loadError) {
    return <div className="container-page py-16"><CartLoadError message={loadError} onRetry={reload} /></div>;
  }

  if (!items.length) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Your cart is empty" message="Browse our flashcards and add a few to your cart." />
        <div className="mt-6 text-center"><Link to="/our-products" className="btn-primary">Continue shopping</Link></div>
      </div>
    );
  }

  const d = summary.delivery;
  const toFree = d.freeAbove != null && !d.free ? Math.max(0, d.freeAbove - summary.subtotal) : 0;

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-extrabold">Your cart</h1>
      {dropped > 0 && <p className="mt-3 rounded-2xl bg-brand-orange-light/20 p-3 text-sm text-brand-navy" role="status">Some items are no longer available and were removed from your cart.</p>}
      {error && <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <ul className="space-y-4">
          {items.map((l) => (
            <li key={l.productId} className="card flex gap-4 p-4">
              <Link to={`/product/${l.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-brand-mist sm:h-28 sm:w-28">
                {l.image && <img src={l.image} alt={l.name} className="h-full w-full object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <Link to={`/product/${l.slug}`} className="line-clamp-2 font-bold text-brand-navy hover:text-brand-blue">{l.name}</Link>
                  <button onClick={() => run(() => remove(l.productId))} disabled={busy} aria-label={`Remove ${l.name}`} className="h-8 w-8 shrink-0 rounded-full text-red-500 hover:bg-red-50 disabled:opacity-50"><Trash2 className="mx-auto h-4 w-4" /></button>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {inr(l.unitPrice)} {l.originalPrice && <span className="ml-1 text-slate-400 line-through">{inr(l.originalPrice)}</span>}
                </p>
                {l.problem && <p className="mt-1 text-sm font-semibold text-red-600" role="alert">{l.problem}</p>}
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-full border border-slate-200">
                    <button className="h-9 w-9 font-bold disabled:opacity-40" disabled={busy} onClick={() => run(() => setQuantity(l.productId, l.quantity - 1))} aria-label="Decrease quantity">−</button>
                    <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{l.quantity}</span>
                    <button className="h-9 w-9 font-bold disabled:opacity-40" disabled={busy || l.quantity >= Math.max(1, l.maxQuantity)} onClick={() => run(() => setQuantity(l.productId, l.quantity + 1))} aria-label="Increase quantity">+</button>
                  </div>
                  <p className="font-extrabold text-brand-navy">{inr(l.lineTotal)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(summary.subtotal)}</span></div>
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-1"><Truck className="h-4 w-4" />Delivery (estimate)</span>
            <span>{d.free ? 'Free' : inr(d.charge)}</span>
          </div>
          {toFree > 0 && <p className="rounded-xl bg-brand-mist p-2 text-xs text-brand-navy">Add {inr(toFree)} more for free delivery.</p>}
          {!d.available && <p className="text-xs font-semibold text-red-600">{d.note}</p>}
          <p className="text-xs text-slate-500">Final delivery charge depends on your address. Coupons are applied at checkout.</p>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold text-brand-navy"><span>Total</span><span>{inr(summary.total)}</span></div>
          <button className="btn-primary w-full" disabled={summary.hasProblems || busy} onClick={() => navigate('/checkout')}>Proceed to checkout</button>
          {summary.hasProblems && <p className="text-center text-xs text-red-600">Please fix the items marked above to continue.</p>}
          <Link to="/our-products" className="btn-secondary w-full">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}