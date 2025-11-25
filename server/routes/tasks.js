const express = require('express');
const Joi = require('joi');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

const taskCreateSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow('', null),
  assignedTo: Joi.string().allow('', null),
  client: Joi.string().allow('', null),
  status: Joi.string().valid('pending', 'in-progress', 'completed').default('pending'),
  dueDate: Joi.date().allow(null),
});

const taskUpdateSchema = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow('', null),
  assignedTo: Joi.string().allow('', null),
  client: Joi.string().allow('', null),
  status: Joi.string().valid('pending', 'in-progress', 'completed'),
  dueDate: Joi.date().allow(null),
}).min(1);

// Get all tasks with filters, pagination, and sorting
router.get('/', auth, async (req, res) => {
  try {
    let { status, assignedTo, search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    page = page > 0 ? page : 1;
    limit = limit > 0 && limit <= 100 ? limit : 10;

    const sortOptions = ['title', 'status', 'dueDate', 'createdAt'];
    if (!sortOptions.includes(sortBy)) sortBy = 'createdAt';
    sortOrder = sortOrder === 'asc' ? 1 : -1;

    let query = {};
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const total = await Task.countDocuments(query);

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name')
      .populate('client', 'name')
      .populate('createdBy', 'name')
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
      tasks,
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const { error, value } = taskCreateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const task = new Task({ ...value, createdBy: req.user._id });
    await task.save();
    await new ActivityLog({ action: 'created task', user: req.user._id, details: `Task: ${task.title}` }).save();
    res.status(201).json(task);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Update task
router.patch('/:id', auth, async (req, res) => {
  try {
    const { error, value } = taskUpdateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Task not found' });
    if (req.user.role !== 'admin' && existing.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, value, { new: true });
    await new ActivityLog({ action: 'updated task', user: req.user._id, details: `Task: ${task.title}` }).save();
    res.json(task);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Task not found' });
    if (req.user.role !== 'admin' && existing.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }

    const task = await Task.findByIdAndDelete(req.params.id);
    await new ActivityLog({ action: 'deleted task', user: req.user._id, details: `Task: ${task.title}` }).save();
    res.json(task);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

module.exports = router;
