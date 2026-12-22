import mongoose from 'mongoose';
import { ORDER_STATUSES, PAYMENT_STATUSES, MAX_CART_QUANTITY } from '../utils/constants.js';

const { Schema } = mongoose;

// Everything the customer bought is COPIED into the order, so later product edits never change old orders.
const itemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    slug: String,
    sku: String,
    image: String,
    pieceCount: Number,
    deliveryType: { type: String, enum: ['physical', 'digital', 'combined'] },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: MAX_CART_QUANTITY },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

// Snapshot of the chosen delivery address. Editing the saved address later never changes this.
const addressSnapshotSchema = new Schema(
  {
    fullName: String,
    mobileNumber: String,
    houseNumber: String,
    street: String,
    area: String,
    landmark: String,
    city: String,
    district: String,
    state: String,
    country: String,
    pinCode: String,
    latitude: Number,
    longitude: Number,
    addressType: String,
  },
  { _id: false }
);

const historySchema = new Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    by: { type: Schema.Types.ObjectId, ref: 'User' }, // empty = system
    note: { type: String, maxlength: 500 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true }, // e.g. RBIQ-20261202-AB12C
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contact: { name: String, phone: String, email: String },

    items: { type: [itemSchema], validate: [(v) => v.length > 0, 'An order needs at least one item.'] },
    deliveryAddressSnapshot: { type: addressSnapshotSchema, required: true },

    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: String,
    totalAmount: { type: Number, required: true, min: 0 }, // rupees; Razorpay amount = round(total * 100) paise
    currency: { type: String, default: 'INR' },

    razorpayOrderId: { type: String, unique: true, sparse: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'pending' },
    paidAt: Date,
    expiresAt: Date, // unpaid orders are released after this time

    orderStatus: { type: String, enum: ORDER_STATUSES, default: 'placed' },
    statusHistory: [historySchema],

    shipment: {
      courierPartner: String,
      trackingNumber: String,
      trackingUrl: String,
      expectedDelivery: Date,
    },
    cancellation: { reason: String, requestedAt: Date, cancelledAt: Date, cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' } },

    // Admin-only. Never returned unless a query explicitly asks for it.
    internalNotes: {
      type: [{ _id: false, note: { type: String, maxlength: 1000 }, by: { type: Schema.Types.ObjectId, ref: 'User' }, at: { type: Date, default: Date.now } }],
      select: false,
    },
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });
// Fast "has this customer paid for this product?" check used by protected video access.
orderSchema.index({ userId: 1, paymentStatus: 1, 'items.productId': 1 });

export default mongoose.model('Order', orderSchema);