import mongoose from 'mongoose';
import Order from '../../models/Order.js';
import Payment from '../../models/Payment.js';
import User from '../../models/User.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { escapeRegex } from '../../utils/escapeRegex.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../../utils/constants.js';
import { cancelOrder } from '../../services/orderActions.js';

const FLOW = ['payment_confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const DELIVERY_QUEUE = ['payment_confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery'];
const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);

const findOrder = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid order.');
  const order = await Order.findById(id);
  if (!order) throw new ApiError(404, 'Order not found.');
  return order;
};

export const listOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const q = req.query;
  const filter = {};

  if (q.queue === 'delivery') {
    // Deliveries: paid orders that are not finished yet.
    filter.paymentStatus = 'paid';
    filter.orderStatus = { $in: DELIVERY_QUEUE.includes(q.status) ? [q.status] : DELIVERY_QUEUE };
  } else {
    if (ORDER_STATUSES.includes(q.status)) filter.orderStatus = q.status;
    if (PAYMENT_STATUSES.includes(q.payment)) filter.paymentStatus = q.payment;
  }

  if (typeof q.search === 'string' && q.search.trim()) {
    const rx = new RegExp(escapeRegex(q.search.trim().slice(0, 60)), 'i');
    filter.$or = [{ orderNumber: rx }, { 'contact.name': rx }, { 'contact.email': rx }, { 'contact.phone': rx }, { 'deliveryAddressSnapshot.pinCode': rx }];
  }

  const range = {};
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.from || '')) range.$gte = new Date(`${q.from}T00:00:00.000Z`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.to || '')) range.$lt = new Date(new Date(`${q.to}T00:00:00.000Z`).getTime() + 24 * 60 * 60 * 1000);
  if (Object.keys(range).length) filter.createdAt = range;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('orderNumber contact items totalAmount paymentStatus orderStatus deliveryAddressSnapshot shipment createdAt')
      .lean(),
    Order.countDocuments(filter),
  ]);

  // Attach the Razorpay payment id for each order.
  const payments = await Payment.find({ orderId: { $in: orders.map((o) => o._id) }, status: 'captured' }).select('orderId razorpayPaymentId').lean();
  const byOrder = new Map(payments.map((p) => [String(p.orderId), p.razorpayPaymentId]));
  const data = orders.map((o) => ({ ...o, paymentId: byOrder.get(String(o._id)) || '' }));

  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid order.');
  const order = await Order.findById(req.params.id).select('+internalNotes').populate('internalNotes.by', 'fullName email').lean();
  if (!order) throw new ApiError(404, 'Order not found.');
  const [customer, payments] = await Promise.all([
    User.findById(order.userId).select('fullName email phone emailVerified phoneVerified status').lean(),
    Payment.find({ orderId: order._id }).select('razorpayPaymentId method status amount signatureVerified verifiedVia failureReason capturedAt refunds createdAt').lean(),
  ]);
  res.json({ success: true, data: { order, customer, payments } });
});

// PUT /api/admin/orders/:id/status  { status, note?, courierPartner?, trackingNumber? }
// Orders only move FORWARD, only when paid, and need a courier + tracking number from "shipped" onwards.
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id);
  const status = clean(req.body?.status, 40);
  const note = clean(req.body?.note, 500);

  if (status === 'cancelled') {
    const cancelled = await cancelOrder(order._id, { by: req.user._id, reason: note || 'Cancelled by the store' });
    return res.json({ success: true, data: cancelled });
  }

  if (!FLOW.includes(status)) throw new ApiError(400, 'Choose a valid status.');
  if (order.paymentStatus !== 'paid') throw new ApiError(409, 'Only paid orders can be processed.');
  if (order.orderStatus === 'cancelled') throw new ApiError(409, 'This order is cancelled.');
  if (FLOW.indexOf(status) <= FLOW.indexOf(order.orderStatus)) throw new ApiError(400, 'An order can only move forward to a later status.');

  const courier = clean(req.body?.courierPartner, 80) || order.shipment?.courierPartner || '';
  const tracking = clean(req.body?.trackingNumber, 80) || order.shipment?.trackingNumber || '';
  if (FLOW.indexOf(status) >= FLOW.indexOf('shipped') && (!courier || !tracking)) {
    throw new ApiError(400, 'Add the courier partner and tracking number before marking the order as shipped.', 'SHIPMENT_REQUIRED');
  }

  const $set = { orderStatus: status };
  if (courier) $set['shipment.courierPartner'] = courier;
  if (tracking) $set['shipment.trackingNumber'] = tracking;

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, orderStatus: order.orderStatus }, // fails if someone else changed it meanwhile
    { $set, $push: { statusHistory: { status, by: req.user._id, note: note || undefined } } },
    { returnDocument: 'after' }
  );
  if (!updated) throw new ApiError(409, 'This order was just changed by someone else. Please reload.');
  res.json({ success: true, data: updated });
});

// PUT /api/admin/orders/:id/shipment  { courierPartner, trackingNumber, trackingUrl, expectedDelivery }
export const updateShipment = asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id);
  if (order.paymentStatus !== 'paid') throw new ApiError(409, 'Shipment details can only be added to paid orders.');

  const b = req.body || {};
  const $set = {};
  const $unset = {};
  const put = (field, value) => (value ? ($set[`shipment.${field}`] = value) : ($unset[`shipment.${field}`] = ''));

  put('courierPartner', clean(b.courierPartner, 80));
  put('trackingNumber', clean(b.trackingNumber, 80));

  const url = clean(b.trackingUrl, 500);
  if (url && !/^https:\/\//i.test(url)) throw new ApiError(400, 'The tracking link must start with https://');
  put('trackingUrl', url);

  const when = clean(b.expectedDelivery, 20);
  if (when) {
    const date = new Date(`${when}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) throw new ApiError(400, 'Enter a valid expected delivery date.');
    $set['shipment.expectedDelivery'] = date;
  } else {
    $unset['shipment.expectedDelivery'] = '';
  }

  const update = {};
  if (Object.keys($set).length) update.$set = $set;
  if (Object.keys($unset).length) update.$unset = $unset;
  const updated = await Order.findByIdAndUpdate(order._id, update, { returnDocument: 'after' });
  res.json({ success: true, data: updated });
});

// POST /api/admin/orders/:id/notes  { note }: internal only, never shown to customers.
export const addOrderNote = asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id);
  const note = clean(req.body?.note, 1000);
  if (!note) throw new ApiError(400, 'Write a note first.');
  await Order.updateOne({ _id: order._id }, { $push: { internalNotes: { note, by: req.user._id } } });
  res.status(201).json({ success: true, data: { added: true } });
});