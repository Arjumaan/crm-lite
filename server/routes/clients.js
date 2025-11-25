const express = require('express');
const Client = require('../models/Client');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all clients with search, filters, pagination, and sorting
router.get('/', auth, async (req, res) => {
  try {
    let { search, company, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Validate and sanitize pagination params
    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    page = page > 0 ? page : 1;
    limit = limit > 0 && limit <= 100 ? limit : 10;

    // Validate sorting params
    const sortOptions = ['name', 'email', 'company', 'createdAt'];
    if (!sortOptions.includes(sortBy)) sortBy = 'createdAt';
    sortOrder = sortOrder === 'asc' ? 1 : -1;

    // Build query
    let query = {};
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') }
      ];
    }
    if (company) query.company = new RegExp(company, 'i');

    // Count total matching documents for pagination metadata
    const total = await Client.countDocuments(query);

    // Query with pagination and sorting
    const clients = await Client.find(query)
      .populate('createdBy', 'name')
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    res.send({
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
      clients,
    });
  } catch (e) {
    res.status(500).send({ error: e.message || 'Server error' });
  }
});

// Create client
router.post('/', auth, async (req, res) => {
  try {
    const client = new Client({ ...req.body, createdBy: req.user._id });
    await client.save();
    await new ActivityLog({ action: 'created client', user: req.user._id, details: `Client: ${client.name}` }).save();
    res.status(201).send(client);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Update client
router.patch('/:id', auth, async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!client) return res.status(404).send();
    await new ActivityLog({ action: 'updated client', user: req.user._id, details: `Client: ${client.name}` }).save();
    res.send(client);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Delete client
router.delete('/:id', auth, async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).send();
    await new ActivityLog({ action: 'deleted client', user: req.user._id, details: `Client: ${client.name}` }).save();
    res.send(client);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;
