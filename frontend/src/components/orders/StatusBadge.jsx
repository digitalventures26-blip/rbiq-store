import { ORDER_LABELS, PAYMENT_LABELS, orderTone, paymentTone } from '../../utils/orderStatus';

export default function StatusBadge({ order, status, payment }) {
  const value = order ? order.orderStatus : status;
  const isPayment = payment !== undefined;
  const key = isPayment ? payment : value;
  const label = isPayment ? PAYMENT_LABELS[key] || key : ORDER_LABELS[key] || key;
  const tone = isPayment ? paymentTone(key) : orderTone(key);
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{label}</span>;
}