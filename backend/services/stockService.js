import Product from '../models/Product.js';

// Gives stock back for physical items (used when an order is cancelled).
export async function restoreStock(items) {
  const ops = items
    .filter((i) => i.deliveryType !== 'digital')
    .map((i) => ({ updateOne: { filter: { _id: i.productId }, update: { $inc: { stockQuantity: i.quantity } } } }));
  if (ops.length) await Product.bulkWrite(ops);
}