export default function PageLoader() {
  return (
    <div className="flex justify-center py-24" role="status" aria-label="Loading">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-mist border-t-brand-blue" />
    </div>
  );
}