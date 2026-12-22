export const ORDER_STATUSES = [
  'placed',
  'payment_confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
];
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refund_pending', 'refunded', 'partially_refunded'];
export const MAX_CART_QUANTITY = 10;
export const PHONE_REGEX = /^[6-9]\d{9}$/; // Indian mobile, 10 digits
export const PIN_REGEX = /^[1-9]\d{5}$/; // Indian PIN code