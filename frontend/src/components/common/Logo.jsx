import { brand } from '../../config/brand';
import logoMark from '../../assets/rbiq-logo-mark.png';

// Light backgrounds show the real logo. Its letters are dark navy, so dark
// backgrounds (light = true) use a text version: white "RBI" + warm "Q".
export default function Logo({ showTagline = false, light = false, className = '' }) {
  if (!light) {
    return (
      <span className={`inline-flex items-center gap-3 ${className}`}>
        <img src={logoMark} alt={brand.name} width="402" height="277" className="h-16 w-auto shrink-0" />
        {showTagline && (
          <span className="max-w-[7.5rem] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.18em] text-brand-navy/60">
            {brand.tagline}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-display text-3xl font-extrabold tracking-tight">
        <span className="text-white">RBI</span>
        <span className="text-gradient-warm">Q</span>
      </span>
      {showTagline && (
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
          {brand.tagline}
        </span>
      )}
    </span>
  );
}
