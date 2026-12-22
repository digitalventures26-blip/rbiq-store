import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Text / email / password input with label, error text and password visibility toggle.
export default function Field({ id, label, type = 'text', value, onChange, error, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-brand-navy">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-2xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${
            error ? 'border-red-400 focus:ring-red-100' : 'border-slate-200 focus:border-brand-blue focus:ring-brand-blue/20'
          } ${isPassword ? 'pr-12' : ''}`}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 hover:text-brand-blue">
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600" role="alert">{error}</p>}
    </div>
  );
}