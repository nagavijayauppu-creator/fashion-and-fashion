const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true }, // e.g., Lining cloth, Thread, Tailor salary
  amount: { type: Number, required: true },
  category: { type: String, default: 'Material' },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Expense', expenseSchema);