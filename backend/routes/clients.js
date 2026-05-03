// backend/routes/clients.js
const express = require('express');
const Client = require('../models/Client');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

// Get all clients (with filters)
router.get('/', auth, roleCheck('Admin', 'Manager', 'Sales Agent'), async (req, res) => {
  try {
    const { status, assignedAgent, search, page = 1, limit = 20 } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (assignedAgent) query.assignedAgentId = assignedAgent;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Sales agents can only see their assigned clients
    if (req.user.role === 'Sales Agent') {
      query.assignedAgentId = req.user.id;
    }
    
    const clients = await Client.find(query)
      .populate('assignedAgentId', 'fullname email')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await Client.countDocuments(query);
    
    res.json({
      clients,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single client
router.get('/:id', auth, async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('assignedAgentId', 'fullname email phone');
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
    // Check permission
    if (req.user.role === 'Sales Agent' && client.assignedAgentId?._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(client);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new client
router.post('/', auth, roleCheck('Admin', 'Sales Agent'), async (req, res) => {
  try {
    const client = new Client({
      ...req.body,
      assignedAgentId: req.body.assignedAgentId || (req.user.role === 'Sales Agent' ? req.user.id : null)
    });
    
    await client.save();
    res.status(201).json(client);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update client
router.put('/:id', auth, async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
    // Check permission
    if (req.user.role === 'Sales Agent' && client.assignedAgentId?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const updatedClient = await Client.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    res.json(updatedClient);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add communication
router.post('/:id/communications', auth, async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
    client.communicationHistory.push({
      ...req.body,
      createdBy: req.user.id,
      date: new Date()
    });
    client.updatedAt = Date.now();
    
    await client.save();
    res.json(client);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete client
router.delete('/:id', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;