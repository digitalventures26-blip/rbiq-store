import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { restoreStock } from './stockService.js';

// Cancels an order. Used by both the customer and the admin (the rules differ only in allowedStatuses).
// A paid order becomes "refund pending" so the team knows to refund it.
export async function cancelOrder(orderId, { by, reason, allowedStatuses }) {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found.');
  if (['cancelled', 'delivered'].includes(order.orderStatus)) {
    throw new ApiError(409, `This order is already ${order.orderStatus}.`);
  }
  if (allowedStatuses && !allowedStatuses.includes(order.orderStatus)) {
    throw new ApiError(403, 'This order can no longer be cancelled online. Please contact us.', 'CANCEL_NOT_ALLOWED');
  }

  let paymentStatus = order.paymentStatus;
  if (paymentStatus === 'paid') paymentStatus = 'refund_pending';
  else if (paymentStatus === 'pending') paymentStatus = 'failed';

  // Only succeeds if nobody changed the order in the meantime.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, orderStatus: order.orderStatus, paymentStatus: order.paymentStatus },
    {
      $set: {
        orderStatus: 'cancelled',
        paymentStatus,
        'cancellation.reason': reason,
        'cancellation.cancelledAt': new Date(),
        'cancellation.cancelledBy': by,
      },
      $push: { statusHistory: { status: 'cancelled', by, note: reason } },
    },
    { returnDocument: 'after' }
  );
  if (!updated) throw new ApiError(409, 'This order just changed. Please reload and try again.');

  await restoreStock(order.items);
  return updated;
}