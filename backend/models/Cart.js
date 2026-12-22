import mongoose from 'mongoose';
import { MAX_CART_QUANTITY } from '../utils/constants.js';

const { Schema } = mongoose;

// The cart stores only product ids and quantities. Prices are ALWAYS re-read from products on the server.
const cartSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
      {
        _id: false,
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1, max: MAX_CART_QUANTITY },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);