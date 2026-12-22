export default function GoogleButton({ onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
            className="btn w-full border-2 border-slate-200 bg-white text-brand-navy hover:bg-brand-mist">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-warm text-xs font-extrabold text-white">G</span>
      Continue with Google
    </button>
  );
}