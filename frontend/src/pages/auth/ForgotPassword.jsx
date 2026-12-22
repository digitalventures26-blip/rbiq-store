import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell';
import Field from '../../components/auth/Field';
import useAuth from '../../hooks/useAuth';
import { isEmail } from '../../utils/validators';
import { authErrorMessage } from '../../utils/authErrors';

export default function ForgotPassword() {
  const { resetPassword, configured } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Reset password – RBIQ';
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      // Same message whether or not the account exists, so emails can't be probed.
      if (err?.code === 'auth/user-not-found') setSent(true);
      else setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we’ll send you a reset link."
      footer={<Link to="/login" className="font-semibold text-brand-blue hover:underline">← Back to login</Link>}
    >
      {sent ? (
        <p className="rounded-2xl bg-green-50 p-4 text-sm text-green-800" role="status">
          If an account exists for <strong>{email.trim()}</strong>, a password reset link is on its way. Check your inbox and spam folder.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field id="email" label="Email address" type="email" value={email} onChange={setEmail} autoComplete="email" error={error} />
          <button type="submit" className="btn-primary w-full" disabled={busy || !configured}>{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
    </AuthShell>
  );
}