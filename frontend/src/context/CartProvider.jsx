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
const messageOf = (err) => err.response?.data?.message || 'Could not update your cart. Please try again.';

// Combining a guest cart with a saved cart: the larger quantity wins (safe to repeat).
function mergeItems(a, b) {
  const map = new Map();
  [...a, ...b].forEach(({ productId, quantity }) => map.set(productId, Math.min(MAX_QTY, Math.max(map.get(productId) || 0, quantity))));
  return [...map].map(([productId, quantity]) => ({ productId, quantity }));
}

// Guests: the cart lives on their device. Logged-in customers: it lives in the database.
// Prices always come from the server; this file only keeps product ids and quantities.
export default function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid || null;
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const cartRef = useRef(cart);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  // Load the cart on start-up, and again when someone logs in or out (merging any guest cart).
  useEffect(() => {
    if (authLoading) return undefined;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const guest = readLocal();
        if (uid) {
          let data = (await api.get('/cart')).data.data;
          if (guest.length) {
            data = (await api.put('/cart', { items: mergeItems(toRaw(data), guest) })).data.data;
            writeLocal([]);
          }
          if (!cancelled) setCart(data);
        } else if (guest.length) {
          const data = (await api.post('/cart/price', { items: guest })).data.data;
          writeLocal(toRaw(data));
          if (!cancelled) setCart(data);
        } else if (!cancelled) {
          setCart(EMPTY);
        }
      } catch {
        if (!cancelled) setCart(EMPTY);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, uid]);

  const save = useCallback(
    async (next) => {
      setBusy(true);
      try {
        if (uid) {
          setCart((await api.put('/cart', { items: next })).data.data);
        } else if (next.length) {
          const data = (await api.post('/cart/price', { items: next })).data.data;
          writeLocal(toRaw(data));
          setCart(data);
        } else {
          writeLocal([]);
          setCart(EMPTY);
        }
      } catch (err) {
        throw new Error(messageOf(err));
      } finally {
        setBusy(false);
      }
    },
    [uid]
  );

  const add = useCallback(
    (product, qty = 1) => {
      const current = toRaw(cartRef.current);
      const id = String(product._id);
      const found = current.find((i) => i.productId === id);
      const next = found
        ? current.map((i) => (i.productId === id ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + qty) } : i))
        : [...current, { productId: id, quantity: Math.min(MAX_QTY, qty) }];
      return save(next);
    },
    [save]
  );

  const setQuantity = useCallback(
    (productId, qty) => {
      const current = toRaw(cartRef.current);
      const next = qty < 1
        ? current.filter((i) => i.productId !== productId)
        : current.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(MAX_QTY, qty) } : i));
      return save(next);
    },
    [save]
  );

  const remove = useCallback((productId) => setQuantity(productId, 0), [setQuantity]);
  const clear = useCallback(() => save([]), [save]);

  const value = useMemo(
    () => ({
      items: cart.items,
      itemCount: cart.itemCount,
      summary: cart.summary,
      dropped: cart.dropped,
      loading,
      busy,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [cart, loading, busy, add, setQuantity, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}