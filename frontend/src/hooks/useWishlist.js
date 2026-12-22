import { useCallback, useEffect, useState } from 'react';

// Wishlist is stored on this device for now. Syncing it to the customer's account comes with login/backend.
const KEY = 'rbiq_wishlist';
const EVENT = 'rbiq-wishlist-changed';

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export default function useWishlist() {
  const [slugs, setSlugs] = useState(read);

  useEffect(() => {
    const sync = () => setSlugs(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = useCallback((slug) => {
    const current = read();
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable (private mode); ignore */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { slugs, has: (slug) => slugs.includes(slug), toggle };
}