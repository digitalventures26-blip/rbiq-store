import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import AuthShell from '../../components/auth/AuthShell';
import Field from '../../components/auth/Field';
import GoogleButton from '../../components/auth/GoogleButton';
import PhoneAuth from '../../components/auth/PhoneAuth';
import useAuth from '../../hooks/useAuth';
import { isEmail, nameProblem, passwordProblem } from '../../utils/validators';
import { authErrorMessage } from '../../utils/authErrors';
import { safeRedirect } from '../../utils/safeRedirect';

export default function Register() {
  const { user, register, loginWithGoogle, configured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = safeRedirect(location.state?.from);

  const [phoneMode, setPhoneMode] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    document.title = 'Create account – RBIQ';
  }, []);

  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, from, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const n = nameProblem(form.name);
    if (n) next.name = n;
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.';
    const p = passwordProblem(form.password);
    if (p) next.password = p;
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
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
      title="Create your account"
      subtitle="Join RBIQ to shop flashcards and unlock learning videos."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-blue hover:underline">Log in</Link></>}
    >
      {!configured && (
        <p className="mb-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">
          Sign-up is not configured yet. Add the Firebase values to <code>frontend/.env</code> and restart the dev server.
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
              <Smartphone className="h-5 w-5 text-brand-blue" /> Sign up with phone
            </button>
          </div>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field id="name" label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
            <Field id="email" label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
            <Field id="password" label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
            <Field id="confirm" label="Confirm password" type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
            {formError && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{formError}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy || !configured}>{busy ? 'Creating account…' : 'Create account'}</button>
            <p className="text-center text-xs text-slate-500">
              By creating an account you agree to our <Link to="/terms-and-conditions" className="text-brand-blue hover:underline">Terms</Link> and <Link to="/privacy-policy" className="text-brand-blue hover:underline">Privacy Policy</Link>.
            </p>
          </form>
        </>
      )}
    </AuthShell>
  );
}