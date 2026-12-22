import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import { CartContext } from './cartContext';

const KEY = 'rbiq_cart';
const MAX_QTY = 10;
const EMPTY = { items: [], itemCount: 0, dropped: 0, summary: null };

const readLocal = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const writeLocal = (items) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable (private mode); the cart simply won't persist */
  }
};
const toRaw = (cart) => cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
const LOAD_FAILED = 'We could not load your cart. Please try again.';
const messageOf = (err) => err.response?.data?.message || 'Could not update your cart. Please try again.';

// Combining a guest cart with a saved cart: the larger quantity wins (safe to repeat).
function mergeItems(a, b) {
  const map = new Map();
  [...a, ...b].forEach(({ productId, quantity }) => map.set(productId, Math.min(MAX_QTY, Math.max(map.get(productId) || 0, quantity))));
  return [...map].map(([productId, quantity]) => ({ productId, quantity }));
}

// Reads the cart for this customer (or guest), moving any guest cart into the account after login.
async function fetchCart(uid) {
  const guest = readLocal();
  if (uid) {
    const saved = (await api.get('/cart')).data.data;
    if (!guest.length) return saved;
    const merged = (await api.put('/cart', { items: mergeItems(toRaw(saved), guest) })).data.data;
    writeLocal([]);
    return merged;
  }
  if (!guest.length) return EMPTY;
  const data = (await api.post('/cart/price', { items: guest })).data.data;
  writeLocal(toRaw(data));
  return data;
}

async function storeCart(uid, items) {
  if (uid) return (await api.put('/cart', { items })).data.data;
  if (!items.length) {
    writeLocal([]);
    return EMPTY;
  }
  const data = (await api.post('/cart/price', { items })).data.data;
  writeLocal(toRaw(data));
  return data;
}

// Guests: the cart lives on their device. Logged-in customers: it lives in the database.
// Prices always come from the server; this file only keeps product ids and quantities.
export default function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid || null;
  const owner = authLoading ? null : uid || 'guest'; // whose cart this is; null until we know
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const cartRef = useRef(EMPTY);
  const ownerRef = useRef(null);
  const loadedRef = useRef(null); // the owner whose cart was loaded successfully
  const queueRef = useRef(Promise.resolve());

  // Runs cart requests one at a time, so two quick changes can't overwrite each other.
  const enqueue = useCallback((task) => {
    const result = queueRef.current.then(task);
    queueRef.current = result.catch(() => {});
    return result;
  }, []);

  const apply = useCallback((data) => {
    cartRef.current = data;
    loadedRef.current = owner;
    setCart(data);
    setLoadError('');
  }, [owner]);

  // Every save replaces the whole cart, so nothing may be saved until the existing cart has been read.
  const ensureLoaded = useCallback(async () => {
    if (ownerRef.current !== owner || loadedRef.current === owner) return;
    const data = await fetchCart(uid);
    if (ownerRef.current === owner) apply(data);
  }, [owner, uid, apply]);

  const reload = useCallback(async () => {
    if (!owner) return;
    setLoading(true);
    setLoadError('');
    try {
      await enqueue(ensureLoaded);
    } catch {
      if (ownerRef.current === owner) {
        setCart(EMPTY);
        setLoadError(LOAD_FAILED);
      }
    } finally {
      if (ownerRef.current === owner) setLoading(false);
    }
  }, [owner, enqueue, ensureLoaded]);

  // Load the cart on start-up, and again when someone logs in or out.
  useEffect(() => {
    if (ownerRef.current !== owner) loadedRef.current = null;
    ownerRef.current = owner;
    (async () => { await reload(); })();
  }, [owner, reload]);

  // change: receives the current items and returns the new list.
  const update = useCallback(
    async (change) => {
      if (!owner) throw new Error('Your cart is still loading. Please try again in a moment.');
      setBusy(true);
      try {
        await enqueue(async () => {
          await ensureLoaded();
          if (ownerRef.current !== owner) throw new Error('The account changed while the cart was updating.');
          const data = await storeCart(uid, change(toRaw(cartRef.current)));
          if (ownerRef.current === owner) apply(data);
        });
      } catch (err) {
        throw new Error(messageOf(err), { cause: err });
      } finally {
        setBusy(false);
      }
    },
    [owner, uid, enqueue, ensureLoaded, apply]
  );

  const add = useCallback(
    (product, qty = 1) => {
      const id = String(product._id);
      return update((current) =>
        current.some((i) => i.productId === id)
          ? current.map((i) => (i.productId === id ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + qty) } : i))
          : [...current, { productId: id, quantity: Math.min(MAX_QTY, qty) }]
      );
    },
    [update]
  );

  const setQuantity = useCallback(
    (productId, qty) =>
      update((current) =>
        qty < 1
          ? current.filter((i) => i.productId !== productId)
          : current.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(MAX_QTY, qty) } : i))
      ),
    [update]
  );

  const remove = useCallback((productId) => setQuantity(productId, 0), [setQuantity]);
  const clear = useCallback(() => update(() => []), [update]);

  const value = useMemo(
    () => ({
      items: cart.items,
      itemCount: cart.itemCount,
      summary: cart.summary,
      dropped: cart.dropped,
      loading,
      loadError,
      reload,
      busy,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [cart, loading, loadError, reload, busy, add, setQuantity, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}