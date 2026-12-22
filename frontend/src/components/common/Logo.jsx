import { brand } from '../../config/brand';

// CSS wordmark echoing the logo: blue "RBI" + warm-gradient "Q".
export default function Logo({ showTagline = false, light = false, className = '' }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-display text-3xl font-extrabold tracking-tight">
        <span className={light ? 'text-white' : 'text-brand-blue'}>RBI</span>
        <span className="text-gradient-warm">Q</span>
      </span>
      {showTagline && (
        <span className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? 'text-white/70' : 'text-brand-navy/60'}`}>
          {brand.tagline}
        </span>
      )}
    </span>
  );
}