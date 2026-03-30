const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, default: 'Not provided' }
  },
  items: [
    {
      product: { type: String, ref: 'Product' },
      quantity: { type: Number, default: 1 },
    }
  ],
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Order', orderSchema);
