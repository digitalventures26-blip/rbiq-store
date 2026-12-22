export default function StatCard({ icon: Icon, label, value, tone = 'bg-brand-cool' }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white ${tone}`}><Icon className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="truncate text-sm text-slate-500">{label}</p>
        <p className="truncate font-display text-2xl font-extrabold text-brand-navy">{value}</p>
      </div>
    </div>
  );
}