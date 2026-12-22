import axios from 'axios';
import { auth } from './firebase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 60000, // allows a sleeping free Render server to wake up
});

// Attach a fresh Firebase ID token (auto-refreshed by Firebase) to every API call.
// The backend verifies it; the frontend never decides roles or permissions.
api.interceptors.request.use(async (config) => {
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;