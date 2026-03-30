const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  description: { type: String },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  family: { type: String },
  ml: { type: String },
  notes: { type: String },
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  bg: { type: String },
  isNewProduct: { type: Boolean, default: false } // renamed from isNew to avoid conflicts
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
