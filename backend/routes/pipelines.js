// backend/routes/pipelines.js
const express = require('express');
const Pipeline = require('../models/Pipeline');
const Client = require('../models/Client');
const Property = require('../models/Property');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

// Get all pipelines
router.get('/', auth, async (req, res) => {
  try {
    const { stage, agentId, page = 1, limit = 20 } = req.query;
    const query = {};
    
    if (stage) query.currentStage = stage;
    
    let pipelines = Pipeline.find(query)
      .populate('clientId', 'firstName lastName email phone')
      .populate('propertyId', 'title propertyId price location')
      .sort({ updatedAt: -1 });
    
    // Filter by agent if sales agent
    if (req.user.role === 'Sales Agent') {
      const clients = await Client.find({ assignedAgentId: req.user.id }).select('_id');
      const clientIds = clients.map(c => c._id);
      pipelines = pipelines.where('clientId').in(clientIds);
    }
    
    const total = await Pipeline.countDocuments(pipelines._conditions);
    const pipelinesData = await pipelines
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    res.json({
      pipelines: pipelinesData,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pipeline by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const pipeline = await Pipeline.findById(req.params.id)
      .populate('clientId')
      .populate('propertyId')
      .populate('stageHistory.updatedBy', 'fullname');
    
    if (!pipeline) {
      return res.status(404).json({ message: 'Pipeline not found' });
    }
    
    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create pipeline
router.post('/', auth, roleCheck('Admin', 'Sales Agent'), async (req, res) => {
  try {
    const pipeline = new Pipeline(req.body);
    await pipeline.save();
    res.status(201).json(pipeline);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update pipeline stage
router.patch('/:id/stage', auth, async (req, res) => {
  try {
    const { stage, notes } = req.body;
    const pipeline = await Pipeline.findById(req.params.id);
    
    if (!pipeline) {
      return res.status(404).json({ message: 'Pipeline not found' });
    }
    
    // Add to stage history
    pipeline.stageHistory.push({
      stage: stage,
      notes: notes,
      updatedBy: req.user.id,
      enteredAt: new Date()
    });
    
    pipeline.currentStage = stage;
    pipeline.updatedAt = Date.now();
    
    // Update probability based on stage
    const stageProbability = {
      'Inquiry': 10,
      'Site Visit': 25,
      'Negotiation': 40,
      'Reservation': 60,
      'Contract': 75,
      'Payment': 90,
      'Closed': 100
    };
    pipeline.probability = stageProbability[stage] || pipeline.probability;
    
    await pipeline.save();
    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pipeline statistics (for dashboard)
router.get('/stats/summary', auth, roleCheck('Admin', 'Manager'), async (req, res) => {
  try {
    const stages = ['Inquiry', 'Site Visit', 'Negotiation', 'Reservation', 'Contract', 'Payment', 'Closed'];
    const stats = {};
    
    for (const stage of stages) {
      const count = await Pipeline.countDocuments({ currentStage: stage });
      stats[stage] = count;
    }
    
    const totalValue = await Pipeline.aggregate([
      { $match: { currentStage: { $ne: 'Closed' } } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } }
    ]);
    
    res.json({
      stageCounts: stats,
      totalPipelineValue: totalValue[0]?.total || 0,
      totalActiveDeals: await Pipeline.countDocuments({ currentStage: { $ne: 'Closed' } })
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;