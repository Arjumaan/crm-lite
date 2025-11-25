const express = require('express');
const Client = require('../models/Client');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get dashboard stats
router.get('/stats', auth, async (req, res) => {
  try {
    const totalClients = await Client.countDocuments();
    const totalTasks = await Task.countDocuments();
    const tasksByStatus = await Task.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const recentActivities = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('user', 'name');

    res.send({
      totalClients,
      totalTasks,
      tasksByStatus,
      recentActivities,
    });
  } catch (error) {
    res.status(500).send({ error: error.message || 'Server error' });
  }
});

module.exports = router;
