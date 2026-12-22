import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';

export default function ProductFilters({ activeSlug, minPrice, maxPrice, inStock, onChange, onClear }) {
  const { data: categories } = useFetch('/categories?status=active');
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);

  useEffect(() => {
    setMin(minPrice);
    setMax(maxPrice);
  }, [minPrice, maxPrice]);

  const applyPrice = (e) => {
    e.preventDefault();
    let lo = min;
    let hi = max;
    if (lo !== '' && hi !== '' && Number(lo) > Number(hi)) [lo, hi] = [hi, lo];
    onChange({ minPrice: lo, maxPrice: hi });
  };

  const catClass = (active) =>
    `block rounded-xl px-3 py-2 text-sm transition ${active ? 'bg-brand-blue/10 font-semibold text-brand-blue' : 'text-slate-600 hover:bg-brand-mist'}`;

  return (
    <div className="card space-y-6 p-5">
      <div>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wide">Categories</h3>
        <Link to="/our-products" className={catClass(!activeSlug)}>All products</Link>
        {categories?.map((c) => (
          <Link key={c._id} to={`/product-category/${c.slug}`} className={catClass(activeSlug === c.slug)}>{c.name}</Link>
        ))}
      </div>

      <form onSubmit={applyPrice}>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wide">Price (₹)</h3>
        <div className="flex items-center gap-2">
          <input type="number" min="0" inputMode="numeric" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)}
                 className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue" aria-label="Minimum price" />
          <span className="text-slate-400">–</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)}
                 className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue" aria-label="Maximum price" />
        </div>
        <button type="submit" className="btn-navy mt-3 w-full !py-2">Apply</button>
      </form>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-brand-navy">
        <input type="checkbox" checked={inStock} onChange={(e) => onChange({ inStock: e.target.checked })} className="h-4 w-4 accent-brand-blue" />
        In stock only
      </label>

      <button onClick={onClear} className="text-sm font-semibold text-brand-pink hover:underline">Clear all filters</button>
    </div>
  );
}