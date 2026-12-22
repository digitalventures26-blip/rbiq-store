import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import { getSettings } from './settingsService.js';
import { MAX_CART_QUANTITY } from '../utils/constants.js';

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const MAX_LINES = 50;
const OBJECT_ID = /^[a-f\d]{24}$/i;

// Cleans raw cart input: real product ids, whole quantities 1..10, one line per product.
export function normalizeItems(items) {
  const merged = new Map();
  for (const it of Array.isArray(items) ? items.slice(0, 200) : []) {
    const id = String(it?.productId ?? '');
    const qty = Math.floor(Number(it?.quantity));
    if (!OBJECT_ID.test(id) || !Number.isFinite(qty) || qty < 1) continue;
    merged.set(id, Math.min(MAX_CART_QUANTITY, (merged.get(id) || 0) + qty));
  }
  return [...merged].slice(0, MAX_LINES).map(([productId, quantity]) => ({ productId, quantity }));
}

// Reads CURRENT prices and stock from the database. Nothing price-related ever comes from the browser.
async function priceLines(items) {
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) }, status: 'published' })
    .select('name slug sku images sellingPrice discountPrice originalPrice effectivePrice stockQuantity deliveryType')
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [];
  let dropped = 0;
  for (const { productId, quantity } of items) {
    const p = byId.get(productId);
    if (!p || !(p.effectivePrice > 0)) {
      dropped += 1; // unpublished, deleted, or without a price: removed from the cart
      continue;
    }
    const digital = p.deliveryType === 'digital';
    const maxQuantity = digital ? MAX_CART_QUANTITY : Math.min(MAX_CART_QUANTITY, p.stockQuantity);
    let problem = '';
    if (!digital && p.stockQuantity <= 0) problem = 'Out of stock';
    else if (quantity > maxQuantity) problem = `Only ${maxQuantity} available`;

    const original = p.originalPrice > p.effectivePrice ? p.originalPrice : p.discountPrice ? p.sellingPrice : null;
    lines.push({
      productId,
      slug: p.slug,
      name: p.name,
      image: p.images?.[0] || '',
      sku: p.sku || '',
      deliveryType: p.deliveryType,
      unitPrice: p.effectivePrice,
      originalPrice: original,
      quantity,
      maxQuantity,
      lineTotal: round2(p.effectivePrice * quantity),
      problem,
    });
  }
  return { lines, dropped };
}

// Delivery rules come from the Settings document (editable in Admin > Settings), never from code.
export function calcDelivery(settings, lines, subtotal, dest = {}) {
  const d = settings.delivery;
  const base = { standardCharge: d.standardCharge, freeAbove: d.freeDeliveryAbove ?? null };

  if (!lines.some((l) => l.deliveryType !== 'digital')) {
    return { ...base, charge: 0, available: true, free: true, note: 'No delivery needed' };
  }
  if (!d.enabled) return { ...base, charge: 0, available: false, free: false, note: 'Delivery is currently unavailable.' };

  const state = String(dest.state || '').trim().toLowerCase();
  const pin = String(dest.pinCode || '').trim();
  const blockedState = state && d.unavailableStates.some((s) => s.toLowerCase() === state);
  const blockedPin = pin && d.unavailablePinCodes.includes(pin);
  if (blockedState || blockedPin) {
    return { ...base, charge: 0, available: false, free: false, note: 'We do not deliver to this location yet.' };
  }

  let charge = d.standardCharge;
  const zone = d.zones.find(
    (z) => (state && z.states.some((s) => s.toLowerCase() === state)) || (pin && z.pinPrefixes.some((p) => pin.startsWith(p)))
  );
  if (zone) charge = zone.charge;

  const free = d.freeDeliveryAbove != null && subtotal >= d.freeDeliveryAbove;
  return { ...base, charge: free ? 0 : round2(charge), available: true, free, note: free ? 'Free delivery' : '' };
}

export async function evaluateCoupon(code, subtotal, userId) {
  const clean = String(code || '').trim().toUpperCase().slice(0, 30);
  if (!clean) return { code: '', discount: 0 };
  const bad = (error) => ({ code: clean, discount: 0, error });

  const c = await Coupon.findOne({ code: clean, active: true }).lean();
  if (!c) return bad('This coupon code is not valid.');
  const now = new Date();
  if (c.startsAt && now < c.startsAt) return bad('This coupon is not active yet.');
  if (c.expiresAt && now > c.expiresAt) return bad('This coupon has expired.');
  if (subtotal < (c.minOrderAmount || 0)) return bad(`Add items worth ₹${c.minOrderAmount} or more to use this coupon.`);
  if (c.usageLimit && c.usedCount >= c.usageLimit) return bad('This coupon has been fully used.');
  if (userId) {
    const used = await Order.countDocuments({ userId, couponCode: clean, paymentStatus: 'paid' });
    if (used >= (c.perUserLimit || 1)) return bad('You have already used this coupon.');
  }

  let discount = c.type === 'percent' ? (subtotal * c.value) / 100 : c.value;
  if (c.type === 'percent' && c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  return { code: clean, discount: round2(Math.min(discount, subtotal)) };
}

// The one function that prices a cart. Used by the cart pages, the checkout summary and (Stage 9) order creation.
export async function priceCart(rawItems, { userId, couponCode, destination } = {}) {
  const items = normalizeItems(rawItems);
  const { lines, dropped } = await priceLines(items);
  const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
  const settings = (await getSettings()).toObject();

  const delivery = calcDelivery(settings, lines, subtotal, destination);
  const coupon = couponCode ? await evaluateCoupon(couponCode, subtotal, userId) : { code: '', discount: 0 };
  const discount = coupon.discount || 0;
  const total = round2(Math.max(0, subtotal - discount + delivery.charge));

  return {
    items: lines,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    dropped,
    summary: {
      subtotal,
      discount,
      couponCode: coupon.code,
      couponError: coupon.error || '',
      delivery,
      total,
      hasProblems: lines.some((l) => l.problem) || !delivery.available,
    },
  };
}

// What gets saved in the database: only ids and quantities.
export const toStoredItems = (priced) => priced.items.map((l) => ({ productId: l.productId, quantity: l.quantity }));