export default function CartLoadError({ message, onRetry }) {
  return (
    <div className="card p-8 text-center" role="alert">
      <p className="font-semibold text-red-700">{message}</p>
      <button className="btn-primary mt-4" onClick={onRetry}>Try again</button>
    </div>
  );
}
