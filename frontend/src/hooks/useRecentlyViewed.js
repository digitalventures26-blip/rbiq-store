import { useCallback, useState } from 'react';

const KEY = 'rbiq_recent';

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export default function useRecentlyViewed() {
  const [items, setItems] = useState(read);

  const add = useCallback((product) => {
    const next = [product, ...read().filter((i) => i.slug !== product.slug)].slice(0, 8);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable; ignore */
    }
    setItems(next);
  }, []);

  return { items, add };
}