const express = require('express');
const Joi = require('joi');
const Client = require('../models/Client');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

const clientCreateSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow('', null),
  company: Joi.string().allow('', null),
});

const clientUpdateSchema = Joi.object({
  name: Joi.string(),
  email: Joi.string().email(),
  phone: Joi.string().allow('', null),
  company: Joi.string().allow('', null),
}).min(1);

// Get all clients with search, filters, pagination, and sorting
router.get('/', auth, async (req, res) => {
  try {
    let { search, company, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    page = page > 0 ? page : 1;
    limit = limit > 0 && limit <= 100 ? limit : 10;

    const sortOptions = ['name', 'email', 'company', 'createdAt'];
    if (!sortOptions.includes(sortBy)) sortBy = 'createdAt';
    sortOrder = sortOrder === 'asc' ? 1 : -1;

    let query = {};
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
      ];
    }
    if (company) query.company = new RegExp(company, 'i');

    const total = await Client.countDocuments(query);

    const clients = await Client.find(query)
      .populate('createdBy', 'name')
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
      clients,
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Create client
router.post('/', auth, async (req, res) => {
  try {
    const { error, value } = clientCreateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const client = new Client({ ...value, createdBy: req.user._id });
    await client.save();
    await new ActivityLog({ action: 'created client', user: req.user._id, details: `Client: ${client.name}` }).save();
    res.status(201).json(client);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Update client
router.patch('/:id', auth, async (req, res) => {
  try {
    const { error, value } = clientUpdateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const existing = await Client.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Client not found' });
    if (req.user.role !== 'admin' && existing.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }

    const client = await Client.findByIdAndUpdate(req.params.id, value, { new: true });
    await new ActivityLog({ action: 'updated client', user: req.user._id, details: `Client: ${client.name}` }).save();
    res.json(client);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Delete client
router.delete('/:id', auth, async (req, res) => {
  try {
    const existing = await Client.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Client not found' });
    if (req.user.role !== 'admin' && existing.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }

    const client = await Client.findByIdAndDelete(req.params.id);
    await new ActivityLog({ action: 'deleted client', user: req.user._id, details: `Client: ${client.name}` }).save();
    res.json(client);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

module.exports = router;
