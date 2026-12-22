import mongoose from 'mongoose';
import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { priceCart } from '../services/pricingService.js';

const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 100) : '');

// POST /api/checkout/quote: the full, server-calculated order summary for the saved cart.
// The delivery charge is based on a SAVED address that belongs to the customer (never on browser-sent values).
// Order creation and payment (Stage 9) recompute this again, so an edited or stale quote can never be paid.
export const quote = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id }).lean();
  if (!cart?.items?.length) throw new ApiError(400, 'Your cart is empty.', 'CART_EMPTY');

  let address = null;
  const addressId = text(req.body?.addressId);
  if (addressId) {
    if (!mongoose.isValidObjectId(addressId)) throw new ApiError(400, 'Invalid address.');
    address = await Address.findOne({ _id: addressId, userId: req.user._id }).select('-__v').lean();
    if (!address) throw new ApiError(404, 'Address not found.');
  }

  const priced = await priceCart(cart.items, {
    userId: req.user._id,
    couponCode: text(req.body?.couponCode),
    destination: address ? { state: address.state, pinCode: address.pinCode } : {},
  });

  res.json({
    success: true,
    data: {
      ...priced,
      needsDelivery: priced.items.some((l) => l.deliveryType !== 'digital'),
      address,
      phoneVerified: Boolean(req.auth.phone_number),
    },
  });
});