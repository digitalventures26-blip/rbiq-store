import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import ProductCard from '../product/ProductCard';
import { ProductCardSkeleton } from '../common/Skeleton';
import EmptyState from '../common/emptyState';

export default function ProductSection({ title, highlight, subtitle, url }) {
  const { data, loading, error } = useFetch(url);

  return (
    <section className="container-page mt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="section-title">{title} <span className="text-gradient-warm">{highlight}</span></h2>
          <p className="mt-1 text-slate-500">{subtitle}</p>
        </div>
        <Link to="/our-products" className="shrink-0 text-sm font-semibold text-brand-blue hover:underline">View all →</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {loading && Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        {data?.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>

      {!loading && (error || !data?.length) && (
        <div className="mt-4">
          <EmptyState title={error ? 'Could not load products' : 'No products yet'} message={error || 'Published flashcards will appear here.'} />
        </div>
      )}
    </section>
  );
}