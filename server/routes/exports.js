const express = require('express');
const { Parser } = require('json2csv');
const Client = require('../models/Client');
const Task = require('../models/Task');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Export clients as CSV
router.get('/clients', auth, async (req, res) => {
  try {
    const clients = await Client.find().lean();
    const fields = ['name', 'email', 'phone', 'company', 'createdAt'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(clients);

    res.header('Content-Type', 'text/csv');
    res.attachment('clients.csv');
    return res.send(csv);
  } catch (error) {
    res.status(500).send({ error: error.message || 'Server error' });
  }
});

// Export tasks as CSV
router.get('/tasks', auth, async (req, res) => {
  try {
    const tasks = await Task.find().populate('client', 'name').populate('assignedTo', 'name').lean();
    const data = tasks.map(t => ({
      title: t.title,
      description: t.description,
      status: t.status,
      dueDate: t.dueDate,
      client: t.client ? t.client.name : '',
      assignedTo: t.assignedTo ? t.assignedTo.name : '',
      createdAt: t.createdAt
    }));
    const fields = ['title', 'description', 'status', 'dueDate', 'client', 'assignedTo', 'createdAt'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('tasks.csv');
    return res.send(csv);
  } catch (error) {
    res.status(500).send({ error: error.message || 'Server error' });
  }
});

module.exports = router;
