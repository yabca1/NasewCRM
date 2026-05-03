const Client = require('../models/Client');

// Get all clients
const getClients = async (req, res) => {
  try {
    const { status, assignedAgent, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
    const skip = (page - 1) * limit;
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
    
    if (req.user.role === 'Sales Agent') {
      query.assignedAgentId = req.user.id;
    }
    
    const [clients, total] = await Promise.all([
      Client.find(query)
        .populate('assignedAgentId', 'fullname email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Client.countDocuments(query)
    ]);
    
    res.json({ clients, total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single client
const getClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('assignedAgentId', 'fullname email phone');
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
    if (req.user.role === 'Sales Agent' && client.assignedAgentId?._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(client);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Create client
const createClient = async (req, res) => {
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
};

// Update client
const updateClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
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
};

// Delete client
const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Add communication
const addCommunication = async (req, res) => {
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
};

module.exports = {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  addCommunication
};
