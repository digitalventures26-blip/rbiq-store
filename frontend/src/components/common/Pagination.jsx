import { ChevronLeft, ChevronRight } from 'lucide-react';

function pageList(page, pages) {
  const nums = [...new Set([1, pages, page - 1, page, page + 1])]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push(`gap-${n}`);
    out.push(n);
  });
  return out;
}

export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const base = 'flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition';

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button className={`${base} border border-slate-200 text-brand-navy hover:bg-brand-mist disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageList(page, pages).map((item) =>
        typeof item === 'string' ? (
          <span key={item} className="px-1 text-slate-400">…</span>
        ) : (
          <button
            key={item}
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`${base} ${item === page ? 'bg-brand-warm text-white shadow-glow' : 'border border-slate-200 text-brand-navy hover:bg-brand-mist'}`}
          >
            {item}
          </button>
        )
      )}
      <button className={`${base} border border-slate-200 text-brand-navy hover:bg-brand-mist disabled:opacity-40`} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}