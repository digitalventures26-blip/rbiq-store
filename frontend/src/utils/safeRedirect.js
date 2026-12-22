// Prevents open-redirect attacks: only same-site paths are allowed after login.
export function safeRedirect(path, fallback = '/') {
  if (typeof path !== 'string') return fallback;
  if (!path.startsWith('/') || path.startsWith('//')) return fallback;
  if (path.includes('\\') || /[\r\n\t]/.test(path)) return fallback;
  if (/^\/(login|register|forgot-password)/.test(path)) return fallback;
  return path;
}