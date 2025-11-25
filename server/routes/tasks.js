const express = require('express');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all tasks with filters, pagination, and sorting
router.get('/', auth, async (req, res) => {
  try {
    let { status, assignedTo, search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Validate and sanitize pagination params
    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    page = page > 0 ? page : 1;
    limit = limit > 0 && limit <= 100 ? limit : 10;

    // Validate sorting params
    const sortOptions = ['title', 'status', 'dueDate', 'createdAt'];
    if (!sortOptions.includes(sortBy)) sortBy = 'createdAt';
    sortOrder = sortOrder === 'asc' ? 1 : -1;

    // Build query
    let query = {};
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    // Count total matching documents for pagination metadata
    const total = await Task.countDocuments(query);

    // Query with pagination and sorting
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name')
      .populate('client', 'name')
      .populate('createdBy', 'name')
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    res.send({
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
      tasks,
    });
  } catch (e) {
    res.status(500).send({ error: e.message || 'Server error' });
  }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const task = new Task({ ...req.body, createdBy: req.user._id });
    await task.save();
    await new ActivityLog({ action: 'created task', user: req.user._id, details: `Task: ${task.title}` }).save();
    res.status(201).send(task);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Update task
router.patch('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!task) return res.status(404).send();
    await new ActivityLog({ action: 'updated task', user: req.user._id, details: `Task: ${task.title}` }).save();
    res.send(task);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).send();
    await new ActivityLog({ action: 'deleted task', user: req.user._id, details: `Task: ${task.title}` }).save();
    res.send(task);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;
