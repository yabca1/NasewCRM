const Payment = require('../models/Payment');

// Get all payments
const getPayments = async (req, res) => {
  try {
    const { status, clientId } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (clientId) query.clientId = clientId;
    
    const payments = await Payment.find(query)
      .populate('clientId', 'firstName lastName email phone')
      .populate('propertyId', 'title propertyId')
      .populate('validatedBy', 'fullname')
      .sort({ createdAt: -1 });
    
    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get payment by ID
const getPayment = async (req, res) => {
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
};

// Create payment
const createPayment = async (req, res) => {
  try {
    const payment = new Payment(req.body);
    await payment.save();
    res.status(201).json(payment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Validate payment
const validatePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    payment.status = 'Paid';
    payment.paymentDate = new Date();
    payment.validatedBy = req.user.id;
    payment.validationDate = new Date();
    
    await payment.save();
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Add payment evidence
const addEvidence = async (req, res) => {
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
    
    await payment.save();
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getPayments,
  getPayment,
  createPayment,
  validatePayment,
  addEvidence
};