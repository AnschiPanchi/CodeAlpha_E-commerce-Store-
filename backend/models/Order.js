const { Schema, model } = require('mongoose');

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    shippingName: { type: String, required: true },
    shippingEmail: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    subtotal: { type: Number, required: true },
    status: { type: String, required: true, default: 'Processing' },
    items: { type: [orderItemSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = model('Order', orderSchema);