import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import ProductCard from '../../components/product/ProductCard';
import ProductFilters from '../../components/product/ProductFilters';
import Pagination from '../../components/common/Pagination';
import { ProductCardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/emptyState';
import { SORT_OPTIONS, PAGE_SIZE } from '../../utils/constants';

// Serves both /our-products and /product-category/:slug. All state lives in the URL.
export default function Catalogue() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const page = Math.max(1, Number(params.get('page')) || 1);
  const sort = params.get('sort') || 'default';
  const search = params.get('search') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') === 'true';

  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort });
  if (slug) query.set('category', slug);
  if (search) query.set('search', search);
  if (minPrice) query.set('minPrice', minPrice);
  if (maxPrice) query.set('maxPrice', maxPrice);
  if (inStock) query.set('inStock', 'true');

  const { data: category } = useFetch(slug ? `/categories/${slug}` : null);
  const { data: products, meta, loading, error } = useFetch(`/products?${query.toString()}`);

  useEffect(() => {
    document.title = `${category?.name || 'Our Products'} – RBIQ`;
  }, [category]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  // Update URL params; empty / false values remove the param. Changing a filter resets to page 1.
  const update = (changes, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      if (v === '' || v === false || v == null) next.delete(k);
      else next.set(k, String(v));
    });
    if (resetPage) next.delete('page');
    setParams(next);
  };

  const total = meta?.total ?? 0;
  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(page * PAGE_SIZE, total);
  const title = search ? `Results for “${search}”` : category?.name || 'Our Products';

  return (
    <div className="container-page py-8 sm:py-10">
      <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-blue">Home</Link> / <Link to="/our-products" className="hover:text-brand-blue">Our Products</Link>
        {category && <> / <span className="text-brand-navy">{category.name}</span></>}
      </nav>

      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{title}</h1>
      {category?.description && <p className="mt-2 max-w-3xl text-slate-600">{category.description}</p>}
      {search && (
        <button onClick={() => update({ search: '' })} className="mt-3 inline-flex items-center gap-1 rounded-full bg-brand-mist px-3 py-1 text-sm font-semibold text-brand-navy hover:bg-slate-200">
          Clear search <X className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500" aria-live="polite">
          {loading ? 'Loading…' : total ? `Showing ${from}–${to} of ${total} results` : ''}
        </p>
        <div className="flex items-center gap-2">
          <button onClick={() => setFiltersOpen((o) => !o)} className="btn-secondary !px-4 !py-2 lg:hidden" aria-expanded={filtersOpen}>
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
          <label className="sr-only" htmlFor="sort">Sort by</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'default' ? '' : e.target.value })}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-navy outline-none focus:border-brand-blue"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="lg:sticky lg:top-24">
            <ProductFilters
              activeSlug={slug}
              minPrice={minPrice}
              maxPrice={maxPrice}
              inStock={inStock}
              onChange={update}
              onClear={() => setParams({})}
            />
          </div>
        </aside>

        <section>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {loading && Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            {products?.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>

          {!loading && error && <EmptyState title="Could not load products" message={error} />}
          {!loading && !error && !products?.length && (
            <div>
              <EmptyState title="No products found" message="Try different filters or search words." />
              <div className="mt-4 text-center"><button className="btn-secondary" onClick={() => setParams({})}>Clear all filters</button></div>
            </div>
          )}

          <Pagination page={page} pages={meta?.pages} onChange={(p) => update({ page: p }, false)} />
        </section>
      </div>
    </div>
  );
}