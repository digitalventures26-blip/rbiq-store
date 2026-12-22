import { Star } from 'lucide-react';

export default function Stars({ value = 0, size = 'h-4 w-4' }) {
  return (
    <span className="inline-flex gap-0.5 text-brand-orange-light" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${size} ${i < Math.round(value) ? 'fill-current' : 'text-slate-300'}`} />
      ))}
    </span>
  );
}