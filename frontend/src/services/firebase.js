import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

if (!firebaseReady) {
  console.error('Firebase is not configured. Add the VITE_FIREBASE_* values to frontend/.env and restart the dev server.');
}

// Sessions persist across page reloads (Firebase's default: browser local storage).
export const auth = firebaseReady ? getAuth(initializeApp(config)) : null;