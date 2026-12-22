import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Layers, ShoppingCart } from 'lucide-react';
import { inr, priceInfo, isInStock } from '../../utils/format';
import useWishlist from '../../hooks/useWishlist';
import useCart from '../../hooks/useCart';

export default function ProductCard({ product }) {
  const wishlist = useWishlist();
  const cart = useCart();
  const navigate = useNavigate();
  const [status, setStatus] = useState({ busy: false, msg: '', error: false });

  const liked = wishlist.has(product.slug);
  const { price, original, percent } = priceInfo(product);
  const inStock = isInStock(product);
  const href = `/product/${product.slug}`;

  const addToCart = async (buyNow) => {
    setStatus({ busy: true, msg: '', error: false });
    try {
      await cart.add(product, 1);
      if (buyNow) {
        navigate('/checkout');
      } else {
        setStatus({ busy: false, msg: 'Added to cart ✓', error: false });
        setTimeout(() => setStatus((s) => ({ ...s, msg: '' })), 2500);
      }
    } catch (err) {
      setStatus({ busy: false, msg: err.message, error: true });
    }
  };

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-1">
      <div className="relative">
        <Link to={href} className="block aspect-square overflow-hidden bg-brand-mist">
          {product.images?.[0] && (
            <img src={product.images[0]} alt={product.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          )}
        </Link>
        {percent > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-pink px-3 py-1 text-xs font-bold text-white">{percent}% OFF</span>
        )}
        <button
          type="button"
          onClick={() => wishlist.toggle(product.slug)}
          aria-pressed={liked}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-soft transition hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-brand-pink text-brand-pink' : 'text-slate-500'}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-purple">{product.categoryIds?.[0]?.name}</span>
        <h3 className="mt-1 line-clamp-2 text-base font-bold"><Link to={href}>{product.name}</Link></h3>
        {product.pieceCount > 0 && (
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Layers className="h-3.5 w-3.5" />Set of {product.pieceCount} cards</p>
        )}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-extrabold text-brand-navy">{inr(price)}</span>
          {original && <span className="text-sm text-slate-400 line-through">{inr(original)}</span>}
        </div>
        <p className={`mt-1 text-xs font-semibold ${inStock ? 'text-brand-green' : 'text-red-500'}`}>{inStock ? 'In stock' : 'Out of stock'}</p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link to={href} className="btn-secondary !px-3 !py-2">Details</Link>
          <button className="btn-primary !px-3 !py-2" disabled={!inStock || status.busy} onClick={() => addToCart(false)}>
            <ShoppingCart className="h-4 w-4" />{status.busy ? '…' : 'Add'}
          </button>
          <button className="btn-navy col-span-2 !px-3 !py-2" disabled={!inStock || status.busy} onClick={() => addToCart(true)}>Buy now</button>
        </div>
        {status.msg && <p className={`mt-2 text-xs font-semibold ${status.error ? 'text-red-600' : 'text-brand-green'}`} role="status">{status.msg}</p>}
      </div>
    </article>
  );
}