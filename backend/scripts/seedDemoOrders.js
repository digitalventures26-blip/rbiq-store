// Creates DEMO orders in every stage, so the order screens can be tested before payments are connected.
//   npm run seed:demo-orders -- you@example.com    (creates 7 demo orders for that customer)
//   npm run seed:demo-orders -- --clear            (removes them and gives their stock back)
// Demo orders count in the dashboard figures, so clear them before showing real numbers.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Address from '../models/Address.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { restoreStock } from '../services/stockService.js';

const args = process.argv.slice(2);
const clear = args.includes('--clear');
const email = (args.find((a) => !a.startsWith('--')) || '').trim().toLowerCase();
const DAY = 24 * 60 * 60 * 1000;

// [order status, payment status, days ago, shipping details?]
const PLAN = [
  ['placed', 'pending', 0, false],
  ['payment_confirmed', 'paid', 1, false],
  ['processing', 'paid', 2, false],
  ['packed', 'paid', 3, false],
  ['shipped', 'paid', 4, true],
  ['delivered', 'paid', 8, true],
  ['cancelled', 'failed', 6, false],
];
const FLOW = ['placed', 'payment_confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

async function run() {
  await connectDB();

  if (clear) {
    const demo = await Order.find({ orderNumber: /^DEMO-/ });
    for (const o of demo) if (o.orderStatus !== 'cancelled') await restoreStock(o.items);
    await Payment.deleteMany({ razorpayPaymentId: /^pay_DEMO/ });
    const r = await Order.deleteMany({ orderNumber: /^DEMO-/ });
    console.log(`Removed ${r.deletedCount} demo orders.`);
    return;
  }

  if (!email) throw new Error('Usage: npm run seed:demo-orders -- someone@example.com   (a customer who has logged in once)');
  const user = await User.findOne({ email });
  if (!user) throw new Error('No customer has that email. Log in to the website once with that account first.');

  const products = await Product.find({ status: 'published', effectivePrice: { $gt: 0 } }).limit(4);
  if (!products.length) throw new Error('Publish at least one product with a price first (Admin > Products).');

  await Order.deleteMany({ orderNumber: /^DEMO-/ }); // re-running replaces the old demo orders
  await Payment.deleteMany({ razorpayPaymentId: /^pay_DEMO/ });

  const saved = await Address.findOne({ userId: user._id }).lean();
  const address = saved
    ? { fullName: saved.fullName, mobileNumber: saved.mobileNumber, houseNumber: saved.houseNumber, street: saved.street, area: saved.area, city: saved.city, state: saved.state, country: 'India', pinCode: saved.pinCode, addressType: saved.addressType }
    : { fullName: user.fullName || 'Demo Customer', mobileNumber: '9000000001', houseNumber: '12', street: 'Demo Street', area: 'Demo Area', city: 'Puducherry', state: 'Puducherry', country: 'India', pinCode: '605001', addressType: 'home' };

  let n = 0;
  for (const [status, paymentStatus, daysAgo, shipped] of PLAN) {
    n += 1;
    const picks = [products[n % products.length], products[(n + 1) % products.length]].slice(0, n % 2 === 0 ? 2 : 1);
    const items = picks.map((p) => ({
      productId: p._id, name: p.name, slug: p.slug, sku: p.sku, image: p.images?.[0], deliveryType: p.deliveryType,
      unitPrice: p.effectivePrice, quantity: 1, lineTotal: p.effectivePrice,
    }));
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const deliveryCharge = subtotal >= 500 ? 0 : 60;
    const total = subtotal + deliveryCharge;
    const created = new Date(Date.now() - daysAgo * DAY);

    // History: every stage up to the current one (cancelled orders stop after "placed").
    const reached = status === 'cancelled' ? ['placed'] : FLOW.slice(0, FLOW.indexOf(status) + 1);
    const statusHistory = reached.map((s, i) => ({ status: s, at: new Date(created.getTime() + i * 3 * 60 * 60 * 1000), note: s === 'placed' ? 'DEMO order' : undefined }));
    if (status === 'cancelled') statusHistory.push({ status: 'cancelled', at: new Date(created.getTime() + 2 * 60 * 60 * 1000), note: 'Payment not completed in time' });

    const order = await Order.create({
      orderNumber: `DEMO-${String(n).padStart(4, '0')}`,
      userId: user._id,
      contact: { name: address.fullName, phone: user.phone || '+919000000001', email: user.email },
      items,
      deliveryAddressSnapshot: address,
      subtotal, deliveryCharge, discount: 0, totalAmount: total,
      razorpayOrderId: `order_DEMO${String(n).padStart(4, '0')}`,
      paymentStatus,
      paidAt: paymentStatus === 'paid' ? created : undefined,
      orderStatus: status,
      statusHistory,
      shipment: shipped ? { courierPartner: 'DTDC', trackingNumber: `DEMO${100000 + n}`, expectedDelivery: new Date(created.getTime() + 6 * DAY) } : undefined,
      cancellation: status === 'cancelled' ? { reason: 'Payment not completed in time', cancelledAt: new Date(created.getTime() + 2 * 60 * 60 * 1000) } : undefined,
      createdAt: created,
    });

    if (paymentStatus === 'paid') {
      await Payment.create({
        userId: user._id, orderId: order._id, razorpayOrderId: order.razorpayOrderId, razorpayPaymentId: `pay_DEMO${String(n).padStart(4, '0')}`,
        amount: Math.round(total * 100), currency: 'INR', method: 'upi', status: 'captured', signatureVerified: true, verifiedVia: 'checkout', capturedAt: created,
      });
    }
    if (status !== 'cancelled') {
      for (const it of items) {
        if (it.deliveryType !== 'digital') await Product.updateOne({ _id: it.productId, stockQuantity: { $gte: 1 } }, { $inc: { stockQuantity: -1 } });
      }
    }
  }

  console.log(`Created ${PLAN.length} DEMO orders for ${email}. Remove them with: npm run seed:demo-orders -- --clear`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());