import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, trim: true, maxlength: 100 },
    // Optional: phone-only customers have no email. Empty values are stored as "missing".
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true, set: (v) => v || undefined },
    phone: { type: String, trim: true, set: (v) => v || undefined },
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    // Role is set ONLY by the backend / admin tools, never from request data.
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);