export const ORDER_STEPS = [
  ['placed', 'Order placed'],
  ['payment_confirmed', 'Payment confirmed'],
  ['processing', 'Processing'],
  ['packed', 'Packed'],
  ['shipped', 'Shipped'],
  ['out_for_delivery', 'Out for delivery'],
  ['delivered', 'Delivered'],
];

export const ORDER_LABELS = { ...Object.fromEntries(ORDER_STEPS), cancelled: 'Cancelled' };

export const PAYMENT_LABELS = {
  pending: 'Payment pending',
  paid: 'Paid',
  failed: 'Not paid',
  refund_pending: 'Refund pending',
  refunded: 'Refunded',
  partially_refunded: 'Partly refunded',
};

export const orderTone = (s) =>
  ({
    delivered: 'bg-green-50 text-brand-green',
    cancelled: 'bg-red-50 text-red-600',
    shipped: 'bg-brand-blue/10 text-brand-blue',
    out_for_delivery: 'bg-brand-blue/10 text-brand-blue',
  }[s] || 'bg-slate-100 text-slate-600');

export const paymentTone = (s) =>
  ({
    paid: 'bg-green-50 text-brand-green',
    failed: 'bg-red-50 text-red-600',
    refund_pending: 'bg-brand-orange-light/30 text-brand-navy',
    refunded: 'bg-slate-100 text-slate-600',
  }[s] || 'bg-slate-100 text-slate-600');