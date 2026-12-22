import mongoose from 'mongoose';
import User from '../../models/User.js';
import Order from '../../models/Order.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { escapeRegex } from '../../utils/escapeRegex.js';

export const listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const match = { role: 'customer' };
  if (['active', 'blocked'].includes(req.query.status)) match.status = req.query.status;
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const rx = new RegExp(escapeRegex(req.query.search.trim().slice(0, 60)), 'i');
    match.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
  }

  const [data, total] = await Promise.all([
    User.aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $lookup: {
          from: 'orders',
          let: { uid: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$userId', '$$uid'] }, paymentStatus: { $in: ['paid', 'refund_pending', 'refunded', 'partially_refunded'] } } },
            { $group: { _id: null, orders: { $sum: 1 }, spent: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] } } } },
          ],
          as: 'stats',
        },
      },
      {
        $project: {
          fullName: 1, email: 1, phone: 1, status: 1, emailVerified: 1, phoneVerified: 1, createdAt: 1, lastLoginAt: 1,
          orders: { $ifNull: [{ $first: '$stats.orders' }, 0] },
          spent: { $ifNull: [{ $first: '$stats.spent' }, 0] },
        },
      },
    ]),
    User.countDocuments(match),
  ]);

  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getCustomer = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid customer.');
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' })
    .select('fullName email phone status emailVerified phoneVerified createdAt lastLoginAt')
    .lean();
  if (!customer) throw new ApiError(404, 'Customer not found.');
  const orders = await Order.find({ userId: customer._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('orderNumber totalAmount paymentStatus orderStatus createdAt items.name items.quantity')
    .lean();
  res.json({ success: true, data: { customer, orders } });
});

// PUT /api/admin/customers/:id/status  { status: "active" | "blocked" }
// Blocked customers are rejected on every request (see middleware/authenticate.js). Admins can't be blocked here.
export const setCustomerStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid customer.');
  const status = req.body?.status;
  if (!['active', 'blocked'].includes(status)) throw new ApiError(400, 'Status must be active or blocked.');
  const customer = await User.findOneAndUpdate({ _id: req.params.id, role: 'customer' }, { status }, { returnDocument: 'after' }).select('fullName email status');
  if (!customer) throw new ApiError(404, 'Customer not found.');
  res.json({ success: true, data: customer });
});