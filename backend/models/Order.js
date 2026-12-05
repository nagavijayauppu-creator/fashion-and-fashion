const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  dressType: { type: String, required: true }, // e.g., Blouse, Lehenga, Gown
  measurements: { type: String },
  totalAmount: { type: Number, required: true },
  advancePaid: { type: Number, default: 0 },
  deliveryDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Stitching', 'Ready', 'Delivered'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);