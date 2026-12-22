import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { authErrorMessage } from '../../utils/authErrors';

export default function VerifyEmailBanner() {
  const { user, resendVerification, refreshUser } = useAuth();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user || !user.email || user.emailVerified) return null;

  const run = async (fn, okMsg) => {
    setBusy(true);
    setMsg('');
    try {
      await fn();
      setMsg(okMsg);
    } catch (err) {
      setMsg(authErrorMessage(err) || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-brand-orange-light/20 text-sm text-brand-navy" role="status">
      <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2">
        <p>Please verify your email address. We sent a link to <strong>{user.email}</strong>.</p>
        <div className="flex flex-wrap items-center gap-3">
          {msg && <span className="text-xs font-semibold">{msg}</span>}
          <button disabled={busy} onClick={() => run(resendVerification, 'Verification email sent.')} className="font-semibold text-brand-blue hover:underline disabled:opacity-50">Resend email</button>
          <button disabled={busy} onClick={() => run(refreshUser, 'Status refreshed.')} className="font-semibold text-brand-blue hover:underline disabled:opacity-50">I’ve verified</button>
        </div>
      </div>
    </div>
  );
}