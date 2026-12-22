import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { fmtDate } from '../../utils/dates';

export default function Blog() {
  const [page, setPage] = useState(1);
  const { data, meta, loading, error } = useFetch(`/posts?page=${page}&limit=9`);
  useEffect(() => { document.title = 'Blog – RBIQ'; }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [page]);

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Our <span className="text-gradient-warm">Blog</span></h1>
      <p className="mt-2 text-slate-500">Learning tips, ideas and news from RBIQ.</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72" />)}
        {data?.map((p) => (
          <Link key={p._id} to={`/blog/${p.slug}`} className="card group overflow-hidden transition hover:-translate-y-1">
            <div className="aspect-[16/9] bg-brand-mist">{p.coverImage && <img src={p.coverImage} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}</div>
            <div className="p-5">
              <p className="text-xs font-semibold text-brand-purple">{fmtDate(p.publishedAt)}</p>
              <h2 className="mt-1 line-clamp-2 text-lg font-bold">{p.title}</h2>
              {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</p>}
              <span className="mt-3 inline-block text-sm font-semibold text-brand-blue">Read more →</span>
            </div>
          </Link>
        ))}
      </div>

      {error && <div className="mt-6"><EmptyState title="Could not load the blog" message={error} /></div>}
      {data && !data.length && <div className="mt-6"><EmptyState title="No posts yet" message="New articles will appear here soon." /></div>}
      <Pagination page={page} pages={meta?.pages} onChange={setPage} />
    </div>
  );
}