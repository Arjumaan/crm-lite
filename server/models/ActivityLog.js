const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  action: { type: String, required: true }, // e.g., 'created client', 'assigned task'
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  details: { type: String },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
