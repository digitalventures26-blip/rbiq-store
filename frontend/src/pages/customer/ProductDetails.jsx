import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Layers, ShoppingCart, Truck, Zap } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useWishlist from '../../hooks/useWishlist';
import useRecentlyViewed from '../../hooks/useRecentlyViewed';
import useCart from '../../hooks/useCart';
import Stars from '../../components/common/Stars';
import Skeleton from '../../components/common/Skeleton';
import EmptyState from '../../components/common/emptyState';
import { inr, priceInfo, isInStock } from '../../utils/format';

const tabBase = 'border-b-2 px-4 py-3 text-sm font-semibold transition';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const cart = useCart();
  const { data: product, loading, error } = useFetch(`/products/${slug}`);
  const { data: reviews } = useFetch(`/products/${slug}/reviews`);
  const { items: recent, add } = useRecentlyViewed();
  const wishlist = useWishlist();

  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [notice, setNotice] = useState({ text: '', error: false });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setImgIdx(0);
    setQty(1);
    setTab('description');
    setNotice({ text: '', error: false });
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} – RBIQ`;
    add({ slug: product.slug, name: product.name, image: product.images?.[0], price: priceInfo(product).price });
  }, [product, add]);

  if (loading) {
    return (
      <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-4"><Skeleton className="h-8 w-2/3" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-32 w-full" /><Skeleton className="h-12 w-1/2" /></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Product not found" message={error || 'This product may have been removed.'} />
        <div className="mt-6 text-center"><Link to="/our-products" className="btn-primary">Back to products</Link></div>
      </div>
    );
  }

  const { price, original, percent } = priceInfo(product);
  const inStock = isInStock(product);
  const images = product.images?.length ? product.images : [];
  const maxQty = product.deliveryType === 'digital' ? 10 : Math.max(1, Math.min(10, product.stockQuantity || 1));
  const liked = wishlist.has(product.slug);
  const pageUrl = window.location.href;
  const shareText = encodeURIComponent(`${product.name} ${pageUrl}`);
  const shareLinks = [
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`],
    ['X', `https://x.com/intent/tweet?text=${encodeURIComponent(product.name)}&url=${encodeURIComponent(pageUrl)}`],
    ['WhatsApp', `https://wa.me/?text=${shareText}`],
    ['Email', `mailto:?subject=${encodeURIComponent(product.name)}&body=${shareText}`],
  ];

  const deliveryText = {
    physical: 'Delivered to your address across India. Delivery charges are calculated at checkout.',
    digital: 'Digital product: access is unlocked after your payment is verified.',
    combined: 'Physical cards delivered to your address, plus videos unlocked in My Learning after payment.',
  }[product.deliveryType];

  const addToCart = async (buyNow) => {
    setNotice({ text: '', error: false });
    setAdding(true);
    try {
      await cart.add(product, qty);
      if (buyNow) navigate('/checkout');
      else setNotice({ text: 'Added to your cart.', error: false });
    } catch (err) {
      setNotice({ text: err.message, error: true });
    } finally {
      setAdding(false);
    }
  };

  const others = recent.filter((r) => r.slug !== product.slug);

  return (
    <div className="container-page py-8 sm:py-10">
      <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-blue">Home</Link> / <Link to="/our-products" className="hover:text-brand-blue">Our Products</Link>
        {product.categoryIds?.[0] && <> / <Link to={`/product-category/${product.categoryIds[0].slug}`} className="hover:text-brand-blue">{product.categoryIds[0].name}</Link></>}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="card relative aspect-square overflow-hidden bg-brand-mist">
            {images[imgIdx] && <img src={images[imgIdx]} alt={product.name} className="h-full w-full object-cover" />}
            {percent > 0 && <span className="absolute left-4 top-4 rounded-full bg-brand-pink px-3 py-1 text-xs font-bold text-white">{percent}% OFF</span>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((src, i) => (
                <button key={src} onClick={() => setImgIdx(i)} aria-label={`Show image ${i + 1}`}
                        className={`aspect-square overflow-hidden rounded-2xl border-2 ${i === imgIdx ? 'border-brand-blue' : 'border-transparent'}`}>
                  <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {product.previewVideo?.startsWith('https://') && (
            <div className="mt-6">
              <h2 className="mb-2 text-lg font-bold">Video preview</h2>
              <video controls preload="metadata" className="w-full rounded-2xl bg-black" src={product.previewVideo} />
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{product.name}</h1>
          {product.ratingCount > 0 && (
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><Stars value={product.ratingAverage} /> ({product.ratingCount} reviews)</p>
          )}

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand-navy">{inr(price)}</span>
            {original && <span className="text-lg text-slate-400 line-through">{inr(original)}</span>}
          </div>
          <p className={`mt-1 text-sm font-semibold ${inStock ? 'text-brand-green' : 'text-red-500'}`}>
            {inStock ? 'In stock' : 'Out of stock'}
          </p>

          {product.shortDescription && <p className="mt-4 text-slate-600">{product.shortDescription}</p>}
          {product.features?.length > 0 && (
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {product.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
          )}
          {product.pieceCount > 0 && (
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-brand-navy"><Layers className="h-4 w-4 text-brand-purple" />A set of {product.pieceCount} cards</p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-slate-200">
              <button className="h-11 w-11 text-lg font-bold" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
              <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
              <button className="h-11 w-11 text-lg font-bold" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Increase quantity">+</button>
            </div>
            <button className="btn-primary" disabled={!inStock || adding} onClick={() => addToCart(false)}><ShoppingCart className="h-4 w-4" /> {adding ? 'Adding…' : 'Add to cart'}</button>
            <button className="btn-navy" disabled={!inStock || adding} onClick={() => addToCart(true)}><Zap className="h-4 w-4" /> Buy now</button>
            <button onClick={() => wishlist.toggle(product.slug)} aria-pressed={liked} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 hover:bg-brand-mist">
              <Heart className={`h-5 w-5 ${liked ? 'fill-brand-pink text-brand-pink' : 'text-slate-500'}`} />
            </button>
          </div>
          {notice.text && (
            <p className={`mt-3 rounded-xl px-4 py-2 text-sm ${notice.error ? 'bg-red-50 text-red-700' : 'bg-brand-mist text-brand-navy'}`} role="status">
              {notice.text} {!notice.error && <Link to="/cart" className="font-semibold text-brand-blue hover:underline">View cart</Link>}
            </p>
          )}

          {deliveryText && (
            <p className="mt-6 flex gap-2 rounded-2xl bg-brand-mist p-4 text-sm text-slate-600"><Truck className="h-5 w-5 shrink-0 text-brand-blue" />{deliveryText}</p>
          )}

          <dl className="mt-6 space-y-1 text-sm">
            {product.brand && <div className="flex gap-2"><dt className="font-bold text-brand-navy">Brand:</dt><dd>{product.brand}</dd></div>}
            {product.sku && <div className="flex gap-2"><dt className="font-bold text-brand-navy">SKU:</dt><dd>{product.sku}</dd></div>}
            {product.categoryIds?.length > 0 && (
              <div className="flex flex-wrap gap-2"><dt className="font-bold text-brand-navy">Categories:</dt>
                <dd className="flex flex-wrap gap-x-2">{product.categoryIds.map((c) => <Link key={c._id} to={`/product-category/${c.slug}`} className="text-brand-blue hover:underline">{c.name}</Link>)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-bold text-brand-navy">Share:</span>
            {shareLinks.map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">{label}</a>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-14">
        <div role="tablist" className="flex flex-wrap border-b border-slate-200">
          {[['description', 'Description'], ['info', 'Additional information'], ['reviews', `Reviews (${reviews?.length || 0})`]].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                    className={`${tabBase} ${tab === id ? 'border-brand-pink text-brand-navy' : 'border-transparent text-slate-500 hover:text-brand-blue'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="py-6" role="tabpanel">
          {tab === 'description' && <p className="max-w-3xl whitespace-pre-line text-slate-600">{product.description || 'No description available.'}</p>}

          {tab === 'info' && (
            <table className="w-full max-w-xl text-left text-sm">
              <tbody className="divide-y divide-slate-100">
                {product.pieceCount > 0 && <tr><th className="py-3 pr-4 font-bold text-brand-navy">Pieces</th><td>{product.pieceCount}</td></tr>}
                {product.attributes?.map((a) => <tr key={a.name}><th className="py-3 pr-4 font-bold text-brand-navy">{a.name}</th><td>{a.value}</td></tr>)}
                <tr><th className="py-3 pr-4 font-bold text-brand-navy">Delivery type</th><td className="capitalize">{product.deliveryType}</td></tr>
              </tbody>
            </table>
          )}

          {tab === 'reviews' && (
            <div className="max-w-3xl space-y-5">
              {!reviews?.length && <p className="text-slate-500">There are no reviews yet.</p>}
              {reviews?.map((r) => (
                <article key={r._id} className="card p-5">
                  <Stars value={r.rating} />
                  <p className="mt-2 text-slate-600">{r.comment}</p>
                  <p className="mt-3 text-sm font-bold text-brand-navy">{r.userName} <span className="font-normal text-slate-400">· {new Date(r.createdAt).toLocaleDateString('en-IN')}</span></p>
                </article>
              ))}
              <p className="text-sm text-slate-500">Reviews can be written by customers who have bought this product.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recently viewed */}
      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title">Recently <span className="text-gradient-cool">viewed</span></h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {others.slice(0, 6).map((r) => (
              <Link key={r.slug} to={`/product/${r.slug}`} className="card overflow-hidden transition hover:-translate-y-1">
                <div className="aspect-square bg-brand-mist">{r.image && <img src={r.image} alt={r.name} loading="lazy" className="h-full w-full object-cover" />}</div>
                <div className="p-3"><p className="line-clamp-1 text-sm font-bold">{r.name}</p><p className="text-sm text-brand-navy">{inr(r.price)}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}