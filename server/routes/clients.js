const express = require('express');
const Client = require('../models/Client');
const ActivityLog = require('../models/ActivityLog');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all clients with search and filters
router.get('/', auth, async (req, res) => {
  try {
    const { search, company } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') }
      ];
    }
    if (company) query.company = new RegExp(company, 'i');
    const clients = await Client.find(query).populate('createdBy', 'name');
    res.send(clients);
  } catch (e) {
    res.status(500).send(e);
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
