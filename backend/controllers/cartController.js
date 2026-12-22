import Cart from '../models/Cart.js';
import asyncHandler from '../utils/asyncHandler.js';
import { priceCart, toStoredItems } from '../services/pricingService.js';

// GET /api/cart: the logged-in customer's saved cart, priced now.
export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id }).lean();
  const priced = await priceCart(cart?.items || [], { userId: req.user._id });
  if (cart && priced.dropped) {
    await Cart.updateOne({ _id: cart._id }, { items: toStoredItems(priced) }); // remove unavailable products
  }
  res.json({ success: true, data: priced });
});

// PUT /api/cart: replaces the saved cart with the cleaned list and returns it priced.
export const saveCart = asyncHandler(async (req, res) => {
  const priced = await priceCart(req.body?.items, { userId: req.user._id });
  await Cart.findOneAndUpdate(
    { userId: req.user._id },
    { items: toStoredItems(priced) },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true, data: priced });
});

// POST /api/cart/price: public. Prices a guest's cart (nothing is saved).
export const priceGuestCart = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await priceCart(req.body?.items) });
});