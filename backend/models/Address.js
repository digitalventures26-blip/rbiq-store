import mongoose from 'mongoose';
import { PHONE_REGEX, PIN_REGEX } from '../utils/constants.js';

const { Schema } = mongoose;

const addressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    addressType: { type: String, enum: ['home', 'college', 'office', 'other'], default: 'home' },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    mobileNumber: { type: String, required: true, match: [PHONE_REGEX, 'Enter a valid 10-digit mobile number.'] },
    houseNumber: { type: String, required: true, trim: true, maxlength: 100 },
    street: { type: String, required: true, trim: true, maxlength: 150 },
    area: { type: String, required: true, trim: true, maxlength: 150 },
    landmark: { type: String, trim: true, maxlength: 150 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    district: { type: String, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    country: { type: String, default: 'India', trim: true },
    pinCode: { type: String, required: true, match: [PIN_REGEX, 'Enter a valid 6-digit PIN code.'] },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// The database itself guarantees at most ONE default address per customer.
addressSchema.index({ userId: 1, isDefault: 1 }, { unique: true, partialFilterExpression: { isDefault: true } });

export default mongoose.model('Address', addressSchema);