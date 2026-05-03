// backend/routes/payments.js
const express = require('express');
const Payment = require('../models/Payment');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

// Get all payments
router.get('/', auth, async (req, res) => {
  try {
    const { status, clientId, page = 1, limit = 20 } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (clientId) query.clientId = clientId;
    
    const payments = await Payment.find(query)
      .populate('clientId', 'firstName lastName email phone')
      .populate('propertyId', 'title propertyId')
      .populate('validatedBy', 'fullname')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await Payment.countDocuments(query);
    
    res.json({
      payments,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get payment by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('clientId')
      .populate('propertyId')
      .populate('validatedBy', 'fullname');
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create payment record
router.post('/', auth, roleCheck('Admin', 'Operations Officer'), async (req, res) => {
  try {
    const payment = new Payment(req.body);
    await payment.save();
    res.status(201).json(payment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Validate payment
router.patch('/:id/validate', auth, roleCheck('Admin', 'Operations Officer'), async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    payment.status = 'Paid';
    payment.paymentDate = new Date();
    payment.validatedBy = req.user.id;
    payment.validationDate = new Date();
    payment.updatedAt = Date.now();
    
    await payment.save();
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add payment evidence
router.post('/:id/evidence', auth, roleCheck('Admin', 'Operations Officer'), async (req, res) => {
  try {
    const { fileName, fileUrl } = req.body;
    const payment = await Payment.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    payment.paymentEvidence.push({
      fileName,
      fileUrl,
      uploadedAt: new Date()
    });
    payment.updatedAt = Date.now();
    
    await payment.save();
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;