import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import RichText from '../../components/common/RichText';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';
import { fmtDate } from '../../utils/dates';

export default function BlogPost() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(`/posts/${slug}`);

  useEffect(() => {
    document.title = data?.title ? `${data.title} – RBIQ Blog` : 'RBIQ Blog';
  }, [data]);

  return (
    <article className="container-page max-w-3xl py-10 sm:py-14">
      <Link to="/blog" className="text-sm font-semibold text-brand-blue hover:underline">← All posts</Link>
      {loading && <div className="mt-6 space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-72" /></div>}
      {error && <div className="mt-6"><EmptyState title="Post not found" message="This post may have been removed." /></div>}
      {data && (
        <>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{data.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{fmtDate(data.publishedAt)}</p>
          {data.coverImage && <img src={data.coverImage} alt="" className="mt-6 w-full rounded-3xl object-cover" />}
          <div className="mt-6"><RichText text={data.content} /></div>
          {data.tags?.length > 0 && <div className="mt-8 flex flex-wrap gap-2">{data.tags.map((t) => <span key={t} className="rounded-full bg-brand-mist px-3 py-1 text-xs font-semibold text-brand-navy">#{t}</span>)}</div>}
        </>
      )}
    </article>
  );
}