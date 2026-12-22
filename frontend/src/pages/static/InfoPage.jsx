import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import RichText from '../../components/common/RichText';
import FaqAccordion from '../../components/common/FaqAccordion';
import EmptyState from '../../components/common/emptyState';
import Skeleton from '../../components/common/Skeleton';

// One component for About Us, FAQ and every policy page. The text comes from the database (Admin > Pages).
export default function InfoPage({ slug }) {
  const { data, loading, error } = useFetch(`/pages/${slug}`);

  useEffect(() => {
    document.title = data?.title ? `${data.title} – RBIQ` : 'RBIQ';
  }, [data]);

  return (
    <div className="container-page max-w-3xl py-10 sm:py-14">
      {loading && <div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-64" /></div>}
      {error && (
        <div>
          <EmptyState title="This page is not available yet" message="Please check back soon." />
          <div className="mt-6 text-center"><Link to="/" className="btn-primary">Back to Home</Link></div>
        </div>
      )}
      {data && (
        <>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{data.title}</h1>
          <div className="mt-6">{slug === 'faq' ? <FaqAccordion text={data.content} /> : <RichText text={data.content} />}</div>
        </>
      )}
    </div>
  );
}