const mongoose = require('mongoose');

const CommunicationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Call', 'Email', 'WhatsApp', 'Meeting', 'Site Visit'],
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  summary: String,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

const ClientSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    street: String,
    city: String,
    subCity: String
  },
  leadSource: {
    type: String,
    enum: ['Website', 'Phone Call', 'Social Media', 'Referral', 'Walk-in', 'Advertisement'],
    default: 'Website'
  },
  status: {
    type: String,
    enum: ['Lead', 'Qualified', 'Prospect', 'Customer', 'Lost'],
    default: 'Lead'
  },
  assignedAgentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  preferences: {
    propertyType: [String],
    minBudget: Number,
    maxBudget: Number,
    preferredLocations: [String],
    bedrooms: Number,
    bathrooms: Number
  },
  communicationHistory: [CommunicationSchema],
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Client', ClientSchema);