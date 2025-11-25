const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  company: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

// Indexes to improve query performance
clientSchema.index({ email: 1 });
clientSchema.index({ createdBy: 1 });
clientSchema.index({ company: 1 });

module.exports = mongoose.model('Client', clientSchema);
