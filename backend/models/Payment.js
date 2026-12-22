import mongoose from 'mongoose';

const { Schema } = mongoose;

// One document per Razorpay payment attempt. The unique payment id makes duplicate processing impossible.
const paymentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    amount: { type: Number, required: true, min: 0 }, // paise, as Razorpay reports it
    currency: { type: String, default: 'INR' },
    method: String,
    status: {
      type: String,
      enum: ['created', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded'],
      default: 'created',
    },
    signatureVerified: { type: Boolean, default: false },
    verifiedVia: { type: String, enum: ['checkout', 'webhook'] },
    failureReason: String,
    capturedAt: Date,
    refunds: [
      { _id: false, razorpayRefundId: String, amount: Number, status: String, createdAt: { type: Date, default: Date.now } },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);