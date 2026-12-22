import mongoose from 'mongoose';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getSettings } from '../services/settingsService.js';
import { toPublicOrder } from '../services/orderPresenter.js';
import { cancelOrder } from '../services/orderActions.js';

const cancellableStatuses = async () => (await getSettings()).orders.cancellableStatuses;

const findOwned = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid order.');
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id }); // ownership check
  if (!order) throw new ApiError(404, 'Order not found.');
  return order;
};

// GET /api/orders: only orders that were actually paid (unfinished checkouts are not shown).
export const listMyOrders = asyncHandler(async (req, res) => {
  const [orders, allowed] = await Promise.all([
    Order.find({ userId: req.user._id, paymentStatus: { $in: ['paid', 'refund_pending', 'refunded', 'partially_refunded'] } })
      .sort({ createdAt: -1 })
      .limit(50),
    cancellableStatuses(),
  ]);
  res.json({ success: true, data: orders.map((o) => toPublicOrder(o, allowed)) });
});

export const getMyOrder = asyncHandler(async (req, res) => {
  const [order, allowed] = await Promise.all([findOwned(req), cancellableStatuses()]);
  res.json({ success: true, data: toPublicOrder(order, allowed) });
});

// POST /api/orders/:id/cancel: allowed only in the stages the admin ticked in Settings.
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await findOwned(req);
  const allowed = await cancellableStatuses();
  const reason = String(req.body?.reason || 'Cancelled by customer').trim().slice(0, 300);
  const updated = await cancelOrder(order._id, { by: req.user._id, reason, allowedStatuses: allowed });
  res.json({ success: true, data: toPublicOrder(updated, allowed) });
});