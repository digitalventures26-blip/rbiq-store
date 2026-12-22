import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

function loadServiceAccount() {
  if (env.firebaseServiceAccountJson) return JSON.parse(env.firebaseServiceAccountJson);
  const file = path.resolve(env.firebaseServiceAccountPath);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Firebase service account file not found at ${file}. Download it from Firebase console > Project settings > Service accounts.`
    );
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

const app = getApps()[0] || initializeApp({ credential: cert(loadServiceAccount()) });

export const firebaseAuth = getAuth(app);