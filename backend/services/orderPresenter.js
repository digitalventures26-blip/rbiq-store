// What a CUSTOMER may see of an order. Internal notes, user ids and admin ids are never included.
export const toPublicOrder = (o, cancellableStatuses = []) => {
  const d = typeof o.toObject === 'function' ? o.toObject() : o;
  return {
    _id: d._id,
    orderNumber: d.orderNumber,
    items: d.items,
    deliveryAddressSnapshot: d.deliveryAddressSnapshot,
    contact: d.contact,
    subtotal: d.subtotal,
    deliveryCharge: d.deliveryCharge,
    discount: d.discount,
    couponCode: d.couponCode,
    totalAmount: d.totalAmount,
    currency: d.currency,
    paymentStatus: d.paymentStatus,
    orderStatus: d.orderStatus,
    statusHistory: (d.statusHistory || []).map(({ status, at, note }) => ({ status, at, note })),
    shipment: d.shipment,
    cancellation: d.cancellation ? { reason: d.cancellation.reason, cancelledAt: d.cancellation.cancelledAt } : undefined,
    createdAt: d.createdAt,
    paidAt: d.paidAt,
    canCancel: cancellableStatuses.includes(d.orderStatus),
  };
};