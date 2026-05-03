const Pipeline = require('../models/Pipeline');
const Client = require('../models/Client');

// Get all pipelines
const getPipelines = async (req, res) => {
  try {
    const { stage, agentId } = req.query;
    const query = {};
    
    if (stage) query.currentStage = stage;
    
    let pipelineQuery = Pipeline.find(query)
      .populate('clientId', 'firstName lastName email phone')
      .populate('propertyId', 'title propertyId price location')
      .sort({ updatedAt: -1 });
    
    if (req.user.role === 'Sales Agent') {
      const clients = await Client.find({ assignedAgentId: req.user.id }).select('_id');
      const clientIds = clients.map(c => c._id);
      pipelineQuery = pipelineQuery.where('clientId').in(clientIds);
    }
    
    const pipelines = await pipelineQuery;
    res.json(pipelines);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get pipeline by ID
const getPipeline = async (req, res) => {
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
};

// Create pipeline
const createPipeline = async (req, res) => {
  try {
    const pipeline = new Pipeline(req.body);
    await pipeline.save();
    res.status(201).json(pipeline);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update pipeline stage
const updatePipelineStage = async (req, res) => {
  try {
    const { stage, notes } = req.body;
    const pipeline = await Pipeline.findById(req.params.id);
    
    if (!pipeline) {
      return res.status(404).json({ message: 'Pipeline not found' });
    }
    
    pipeline.stageHistory.push({
      stage: stage,
      notes: notes,
      updatedBy: req.user.id,
      enteredAt: new Date()
    });
    
    pipeline.currentStage = stage;
    pipeline.updatedAt = Date.now();
    
    const stageProbability = {
      'Inquiry': 10, 'Site Visit': 25, 'Negotiation': 40,
      'Reservation': 60, 'Contract': 75, 'Payment': 90, 'Closed': 100
    };
    pipeline.probability = stageProbability[stage] || pipeline.probability;
    
    await pipeline.save();
    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get pipeline statistics
const getPipelineStats = async (req, res) => {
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
};

module.exports = {
  getPipelines,
  getPipeline,
  createPipeline,
  updatePipelineStage,
  getPipelineStats
};