import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import AuthShell from '../../components/auth/AuthShell';
import Field from '../../components/auth/Field';
import GoogleButton from '../../components/auth/GoogleButton';
import PhoneAuth from '../../components/auth/PhoneAuth';
import useAuth from '../../hooks/useAuth';
import { isEmail } from '../../utils/validators';
import { authErrorMessage } from '../../utils/authErrors';
import { safeRedirect } from '../../utils/safeRedirect';

export default function Login() {
  const { user, login, loginWithGoogle, configured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = safeRedirect(location.state?.from);

  const [phoneMode, setPhoneMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Login – RBIQ';
  }, []);

  // Once signed in (or if already signed in), go back to where the customer was heading.
  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, from, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isEmail(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setFormError('');
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle={phoneMode ? 'Log in with a code sent to your phone.' : 'Log in to continue learning.'}
      footer={<>New to RBIQ? <Link to="/register" className="font-semibold text-brand-blue hover:underline">Create an account</Link></>}
    >
      {!configured && (
        <p className="mb-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">
          Login is not configured yet. Add the Firebase values to <code>frontend/.env</code> and restart the dev server.
        </p>
      )}

      {phoneMode ? (
        <>
          <PhoneAuth mode="login" />
          <button onClick={() => setPhoneMode(false)} className="mt-5 w-full text-center text-sm font-semibold text-brand-blue hover:underline">
            ← Use email or Google instead
          </button>
        </>
      ) : (
        <>
          <div className="space-y-3">
            <GoogleButton onClick={google} disabled={busy || !configured} />
            <button type="button" onClick={() => setPhoneMode(true)} disabled={!configured}
                    className="btn w-full border-2 border-slate-200 bg-white text-brand-navy hover:bg-brand-mist">
              <Smartphone className="h-5 w-5 text-brand-blue" /> Continue with phone
            </button>
          </div>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field id="email" label="Email address" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="email" />
            <Field id="password" label="Password" type="password" value={password} onChange={setPassword} error={errors.password} autoComplete="current-password" />
            <div className="text-right"><Link to="/forgot-password" className="text-sm font-semibold text-brand-blue hover:underline">Forgot password?</Link></div>
            {formError && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{formError}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy || !configured}>{busy ? 'Please wait…' : 'Login'}</button>
          </form>
        </>
      )}
    </AuthShell>
  );
}