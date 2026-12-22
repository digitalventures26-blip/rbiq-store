import mongoose from 'mongoose';

const { Schema } = mongoose;

const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 30 },
    description: { type: String, trim: true, maxlength: 200 },
    type: { type: String, enum: ['percent', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number, min: 0 }, // cap for percent coupons
    minOrderAmount: { type: Number, min: 0, default: 0 },
    startsAt: Date,
    expiresAt: Date,
    usageLimit: { type: Number, min: 0 }, // total uses; empty = unlimited
    perUserLimit: { type: Number, min: 1, default: 1 },
    usedCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Coupon', couponSchema);