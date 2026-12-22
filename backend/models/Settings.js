import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../utils/constants.js';

const { Schema } = mongoose;

const zoneSchema = new Schema({
  name: { type: String, required: true, trim: true },
  states: [{ type: String, trim: true }],
  pinPrefixes: [{ type: String, trim: true }], // e.g. "605" matches 605001
  charge: { type: Number, required: true, min: 0 },
});

// One document that holds store-wide rules. Edited from the admin dashboard (Stage 6).
// Nothing here is hardcoded in the app: delivery charges and cancellation rules come from this document.
const settingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    delivery: {
      enabled: { type: Boolean, default: true },
      standardCharge: { type: Number, min: 0, default: 0 }, // set the real amount in the admin dashboard
      freeDeliveryAbove: { type: Number, min: 0, default: null }, // null = no free-delivery threshold
      zones: [zoneSchema], // optional location-based charges; first matching zone wins
      unavailableStates: [{ type: String, trim: true }],
      unavailablePinCodes: [{ type: String, trim: true }],
    },
    orders: {
      cancellableStatuses: {
        type: [{ type: String, enum: ORDER_STATUSES }],
        default: ['placed', 'payment_confirmed', 'processing'],
      },
      unpaidOrderExpiryMinutes: { type: Number, min: 5, default: 30 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);