import mongoose from 'mongoose';

const { Schema } = mongoose;

// Every webhook delivery is recorded by its unique event id, so a repeated delivery is processed only once.
const webhookEventSchema = new Schema(
  {
    eventId: { type: String, required: true, unique: true },
    event: { type: String, required: true },
    status: { type: String, enum: ['received', 'processed', 'failed'], default: 'received' },
    error: String,
    payload: { type: Schema.Types.Mixed, select: false },
    processedAt: Date,
  },
  { timestamps: true }
);

webhookEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }); // keep 90 days

export default mongoose.model('WebhookEvent', webhookEventSchema);