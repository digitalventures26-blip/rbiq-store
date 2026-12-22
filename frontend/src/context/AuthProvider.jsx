import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  linkWithPhoneNumber,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, firebaseReady } from '../services/firebase';
import api from '../services/api';
import { AuthContext } from './authContext';

// Plain snapshot of the Firebase user so React re-renders when fields change.
const toProfile = (u) =>
  u
    ? {
        uid: u.uid,
        email: u.email || '',
        displayName: u.displayName || '',
        photoURL: u.photoURL || '',
        phoneNumber: u.phoneNumber || '',
        emailVerified: u.emailVerified,
        providers: u.providerData.map((p) => p.providerId),
      }
    : null;

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase identity
  const [loading, setLoading] = useState(firebaseReady);
  const [account, setAccount] = useState(null); // our database record (includes role)
  const [accountLoading, setAccountLoading] = useState(false);

  const loadAccount = useCallback(
    () =>
      api
        .get('/auth/me')
        .then((res) => setAccount(res.data.data))
        .catch(() => setAccount(null)),
    []
  );

  // The database copies the name from the login token, so get a new token after the name changes.
  const syncName = useCallback(async () => {
    try {
      await auth.currentUser.getIdToken(true);
      await loadAccount();
    } catch {
      /* the name is saved in Firebase; the database catches up at the next token refresh */
    }
  }, [loadAccount]);

  useEffect(() => {
    if (!firebaseReady) return undefined;
    return onAuthStateChanged(auth, (u) => {
      setUser(toProfile(u));
      setLoading(false);
      if (!u) {
        setAccount(null);
        setAccountLoading(false);
        return;
      }
      // Creates / refreshes this customer's database record and tells us their role.
      setAccountLoading(true);
      loadAccount().finally(() => setAccountLoading(false));
    });
  }, [loadAccount]);

  const register = useCallback(async ({ name, email, password }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      /* account exists; the user can resend from the banner */
    }
    setUser(toProfile(cred.user));
    await syncName();
  }, [syncName]);

  const login = useCallback((email, password) => signInWithEmailAndPassword(auth, email, password), []);

  const loginWithGoogle = useCallback(() => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return signInWithPopup(auth, provider);
  }, []);

  const sendPhoneCode = useCallback(async (phone, container, { link = false } = {}) => {
    const verifier = new RecaptchaVerifier(auth, container, { size: 'invisible' });
    try {
      return link
        ? await linkWithPhoneNumber(auth.currentUser, phone, verifier)
        : await signInWithPhoneNumber(auth, phone, verifier);
    } finally {
      verifier.clear();
    }
  }, []);

  const confirmPhoneCode = useCallback(
    async (confirmation, code) => {
      await confirmation.confirm(code);
      if (auth.currentUser) {
        await auth.currentUser.getIdToken(true); // refresh so the token now carries the phone number
        setUser(toProfile(auth.currentUser));
        loadAccount();
      }
    },
    [loadAccount]
  );

  const logout = useCallback(() => signOut(auth), []);
  const resetPassword = useCallback((email) => sendPasswordResetEmail(auth, email), []);
  const resendVerification = useCallback(() => sendEmailVerification(auth.currentUser), []);

  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(toProfile(auth.currentUser));
    loadAccount();
  }, [loadAccount]);

  const updateName = useCallback(async (name) => {
    await updateProfile(auth.currentUser, { displayName: name });
    setUser(toProfile(auth.currentUser));
    await syncName();
  }, [syncName]);

  const value = useMemo(
    () => ({
      user, loading, configured: firebaseReady,
      account, accountLoading,
      // Only used to decide what to SHOW. Real permission checks happen on the server for every admin request.
      isAdmin: account?.role === 'admin',
      register, login, loginWithGoogle, sendPhoneCode, confirmPhoneCode,
      logout, resetPassword, resendVerification, refreshUser, updateName,
    }),
    [user, loading, account, accountLoading, register, login, loginWithGoogle, sendPhoneCode, confirmPhoneCode, logout, resetPassword, resendVerification, refreshUser, updateName]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}