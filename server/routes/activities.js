const express = require('express');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get activity logs
router.get('/', auth, async (req, res) => {
  try {
    const logs = await ActivityLog.find().populate('user', 'name').sort({ timestamp: -1 });
    res.send(logs);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;
