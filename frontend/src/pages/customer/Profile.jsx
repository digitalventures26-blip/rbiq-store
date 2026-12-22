import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, LogOut, ShieldAlert } from 'lucide-react';
import Field from '../../components/auth/Field';
import PhoneAuth from '../../components/auth/PhoneAuth';
import useAuth from '../../hooks/useAuth';
import { nameProblem } from '../../utils/validators';
import { authErrorMessage } from '../../utils/authErrors';
import useFetch from '../../hooks/useFetch';

const METHODS = { 'google.com': 'Google', password: 'Email and password', phone: 'Phone (OTP)' };

export default function Profile() {
  const { user, updateName, logout } = useAuth();
  const navigate = useNavigate();
  const { data: account } = useFetch('/auth/me');
  const [name, setName] = useState(user.displayName);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'My Profile – RBIQ';
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaved(false);
    const problem = nameProblem(name);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await updateName(name.trim());
      setSaved(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  const methods = user.providers.map((p) => METHODS[p] || p).join(', ');
  const badge = (ok) =>
    ok ? (
      <span className="flex items-center gap-1 font-semibold text-brand-green"><BadgeCheck className="h-4 w-4" />Verified</span>
    ) : (
      <span className="flex items-center gap-1 font-semibold text-brand-orange"><ShieldAlert className="h-4 w-4" />Not verified</span>
    );

  return (
    <div className="container-page max-w-2xl py-10">
      <h1 className="text-3xl font-extrabold">My Profile</h1>

      <div className="card mt-6 p-6">
        <dl className="space-y-3 text-sm">
          {user.email && (
            <>
              <div className="flex justify-between gap-4"><dt className="font-bold text-brand-navy">Email</dt><dd className="break-all">{user.email}</dd></div>
              <div className="flex justify-between gap-4"><dt className="font-bold text-brand-navy">Email status</dt><dd>{badge(user.emailVerified)}</dd></div>
            </>
          )}
          <div className="flex justify-between gap-4">
            <dt className="font-bold text-brand-navy">Mobile</dt>
            <dd className="flex items-center gap-3">{user.phoneNumber ? <>{user.phoneNumber}{badge(true)}</> : badge(false)}</dd>
          </div>
          <div className="flex justify-between gap-4"><dt className="font-bold text-brand-navy">Sign-in methods</dt><dd>{methods}</dd></div>
          {account && (
            <div className="flex justify-between gap-4"><dt className="font-bold text-brand-navy">Account type</dt><dd className="capitalize">{account.role}</dd></div>
         )}
        </dl>

        <form onSubmit={save} className="mt-6 space-y-4 border-t border-slate-100 pt-6" noValidate>
          <Field id="name" label="Full name" value={name} onChange={setName} error={error} autoComplete="name" />
          {saved && <p className="text-sm font-semibold text-brand-green" role="status">Name updated.</p>}
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
      </div>

      {!user.phoneNumber && (
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-bold">Verify your mobile number</h2>
          <p className="mb-4 mt-1 text-sm text-slate-500">
            A verified number helps our delivery team reach you, and lets you log in with an SMS code.
          </p>
          <PhoneAuth mode="link" />
        </div>
      )}

      <button onClick={signOut} className="btn-secondary mt-6"><LogOut className="h-4 w-4" />Logout</button>
    </div>
  );
}