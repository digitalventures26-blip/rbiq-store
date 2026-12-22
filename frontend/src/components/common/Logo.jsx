import { brand } from '../../config/brand';
import logoMark from '../../assets/rbiq-logo-mark.png';

// Light backgrounds show the real logo. Its letters are dark navy, so dark
// backgrounds (light = true) use a text version: white "RBI" + warm "Q",
// with the tagline when showTagline is set.
export default function Logo({ showTagline = false, light = false, className = '' }) {
  if (!light) {
    return <img src={logoMark} alt={brand.name} width="402" height="277" className={`h-16 w-auto shrink-0 ${className}`} />;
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
