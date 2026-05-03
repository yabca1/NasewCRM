const Client = require('../models/Client');
const Property = require('../models/Property');
const Pipeline = require('../models/Pipeline');
const Payment = require('../models/Payment');
const Activity = require('../models/Activity');

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalClients,
      activeProperties,
      activePipelines,
      pendingPayments,
      recentActivities,
      pipelineByStage
    ] = await Promise.all([
      Client.countDocuments(),
      Property.countDocuments({ status: 'Available' }),
      Pipeline.countDocuments({ currentStage: { $ne: 'Closed' } }),
      Payment.countDocuments({ status: 'Pending' }),
      Activity.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('clientId', 'firstName lastName')
        .populate('agentId', 'fullname'),
      Pipeline.aggregate([
        { $group: { _id: '$currentStage', count: { $sum: 1 } } }
      ])
    ]);
    
    res.json({
      totalClients,
      activeProperties,
      activePipelines,
      pendingPayments,
      recentActivities,
      pipelineByStage
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSalesPerformance = async (req, res) => {
  try {
    const agentPerformance = await Pipeline.aggregate([
      {
        $lookup: {
          from: 'clients',
          localField: 'clientId',
          foreignField: '_id',
          as: 'client'
        }
      },
      { $unwind: '$client' },
      {
        $group: {
          _id: '$client.assignedAgentId',
          totalDeals: { $sum: 1 },
          closedDeals: {
            $sum: { $cond: [{ $eq: ['$currentStage', 'Closed'] }, 1, 0] }
          },
          totalValue: { $sum: '$estimatedValue' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'agent'
        }
      },
      { $unwind: { path: '$agent', preserveNullAndEmptyArrays: true } }
    ]);
    
    res.json(agentPerformance);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboardStats, getSalesPerformance };