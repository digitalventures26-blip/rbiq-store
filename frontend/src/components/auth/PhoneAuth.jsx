import { useEffect, useRef, useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { authErrorMessage } from '../../utils/authErrors';
import { isIndianMobile } from '../../utils/validators';

const RESEND_SECONDS = 30;

// Friendly message for customers. While developing (npm run dev) the Firebase code is added too.
const describe = (err) => {
  const msg = authErrorMessage(err);
  return import.meta.env.DEV ? `${msg} (${err?.code || err?.message || 'unknown'})` : msg;
};

// mode="login": sign in / create an account with a phone number.
// mode="link":  verify a phone number for the account that is already signed in.
export default function PhoneAuth({ mode = 'login', onSuccess }) {
  const { sendPhoneCode, confirmPhoneCode, configured } = useAuth();
  const recaptchaRef = useRef(null);

  const [digits, setDigits] = useState('');
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = async (e) => {
    if (e) e.preventDefault();
    setError('');
    if (!isIndianMobile(digits)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBusy(true);
    try {
      const result = await sendPhoneCode(`+91${digits}`, recaptchaRef.current, { link: mode === 'link' });
      setConfirmation(result);
      setCode('');
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      console.error('Phone auth error (send):', err?.code, err?.message);
      setError(describe(err));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code.');
      return;
    }
    setBusy(true);
    try {
      await confirmPhoneCode(confirmation, code);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Phone auth error (verify):', err?.code, err?.message);
      setError(describe(err));
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';

  return (
    <div>
      {/* Invisible reCAPTCHA mounts here. It stays in the page for both steps. */}
      <div ref={recaptchaRef} />

      {!confirmation ? (
        <form onSubmit={send} className="space-y-4" noValidate>
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-brand-navy">Mobile number</label>
            <div className="flex gap-2">
              <span className="flex items-center rounded-2xl bg-brand-mist px-4 text-sm font-semibold text-brand-navy">+91</span>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={digits}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ''))}
                className={inputClass}
              />
            </div>
          </div>
          {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={busy || !configured}>{busy ? 'Sending…' : 'Send OTP'}</button>
          <p className="text-center text-xs text-slate-500">We’ll text you a 6-digit code. Indian mobile numbers only; carrier rates may apply.</p>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4" noValidate>
          <p className="text-sm text-slate-600">Enter the 6-digit code sent to <strong>+91 {digits}</strong>.</p>
          <input
            id="otp"
            aria-label="6-digit code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="••••••"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className={`${inputClass} text-center text-xl tracking-[0.5em]`}
          />
          {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? 'Verifying…' : 'Verify and continue'}</button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={() => { setConfirmation(null); setCode(''); setError(''); }} className="font-semibold text-brand-blue hover:underline">Change number</button>
            <button type="button" disabled={cooldown > 0 || busy} onClick={send} className="font-semibold text-brand-blue hover:underline disabled:text-slate-400 disabled:no-underline">
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}