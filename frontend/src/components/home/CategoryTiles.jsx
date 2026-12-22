import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Skeleton from '../common/Skeleton';
import EmptyState from '../common/emptyState';

const accents = [
  'bg-brand-cool',
  'bg-brand-warm',
  'bg-gradient-to-br from-brand-green to-brand-teal',
  'bg-gradient-to-br from-brand-purple to-brand-pink',
  'bg-gradient-to-br from-brand-blue-light to-brand-purple',
  'bg-gradient-to-br from-brand-orange to-brand-pink',
];

export default function CategoryTiles() {
  const { data, loading, error } = useFetch('/categories?status=active&limit=12');

  return (
    <section id="categories" className="container-page mt-16 scroll-mt-28">
      <h2 className="section-title">Shop by <span className="text-gradient-cool">Category</span></h2>
      <p className="mt-1 text-slate-500">Pick a card family and start building a stronger brain.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {loading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
        {data?.map((c, i) => (
          <Link key={c._id} to={`/product-category/${c.slug}`}
                className={`group relative flex h-36 flex-col justify-end overflow-hidden rounded-3xl p-5 text-white shadow-soft transition hover:-translate-y-1 ${accents[i % accents.length]}`}>
            {c.image && <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30 transition duration-500 group-hover:scale-105" />}
            <span className="relative font-display text-lg font-bold leading-tight">{c.name}</span>
            {typeof c.productCount === 'number' && <span className="relative text-xs text-white/80">{c.productCount} products</span>}
          </Link>
        ))}
      </div>

      {!loading && (error || !data?.length) && (
        <div className="mt-4">
          <EmptyState title={error ? 'Could not load categories' : 'No categories yet'} message={error || 'Categories created by the admin will appear here.'} />
        </div>
      )}
    </section>
  );
}