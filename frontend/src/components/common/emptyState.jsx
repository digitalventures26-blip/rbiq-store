import { PackageOpen } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', message = '' }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-200 bg-brand-mist px-6 py-12 text-center">
      <PackageOpen className="h-10 w-10 text-brand-blue" />
      <h3 className="mt-3 text-lg font-bold">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
    </div>
  );
}