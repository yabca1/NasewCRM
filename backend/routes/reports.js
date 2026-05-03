// backend/routes/reports.js
const express = require('express');
const Client = require('../models/Client');
const Property = require('../models/Property');
const Pipeline = require('../models/Pipeline');
const Payment = require('../models/Payment');
const User = require('../models/User');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

// Sales performance report
router.get('/sales-performance', auth, roleCheck('Admin', 'Manager'), async (req, res) => {
  try {
    const { startDate, endDate, agentId } = req.query;
    const dateFilter = {};
    
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    // Agent performance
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
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Revenue report
router.get('/revenue', auth, roleCheck('Admin', 'Manager'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};
    
    if (startDate && endDate) {
      dateFilter.paymentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const revenue = await Payment.aggregate([
      { $match: { status: 'Paid', ...dateFilter } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m', date: '$paymentDate' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'Paid', ...dateFilter } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    res.json({
      monthlyRevenue: revenue,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Property sales report
router.get('/property-sales', auth, roleCheck('Admin', 'Manager'), async (req, res) => {
  try {
    const propertySales = await Pipeline.aggregate([
      { $match: { currentStage: 'Closed' } },
      {
        $lookup: {
          from: 'properties',
          localField: 'propertyId',
          foreignField: '_id',
          as: 'property'
        }
      },
      { $unwind: '$property' },
      {
        $group: {
          _id: '$property.propertyType',
          count: { $sum: 1 },
          totalValue: { $sum: '$estimatedValue' }
        }
      }
    ]);
    
    res.json(propertySales);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Dashboard summary
router.get('/dashboard-summary', auth, async (req, res) => {
  try {
    const [
      totalClients,
      activeProperties,
      activePipelines,
      pendingPayments,
      recentActivities
    ] = await Promise.all([
      Client.countDocuments(),
      Property.countDocuments({ status: 'Available' }),
      Pipeline.countDocuments({ currentStage: { $ne: 'Closed' } }),
      Payment.countDocuments({ status: 'Pending' }),
      Pipeline.find()
        .populate('clientId', 'firstName lastName')
        .populate('propertyId', 'title')
        .sort({ updatedAt: -1 })
        .limit(5)
    ]);
    
    res.json({
      totalClients,
      activeProperties,
      activePipelines,
      pendingPayments,
      recentActivities
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;