const mongoose = require('mongoose');

const StageHistorySchema = new mongoose.Schema({
  stage: {
    type: String,
    enum: ['Inquiry', 'Site Visit', 'Negotiation', 'Reservation', 'Contract', 'Payment', 'Closed'],
    required: true
  },
  enteredAt: {
    type: Date,
    default: Date.now
  },
  notes: String,
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

const PipelineSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  currentStage: {
    type: String,
    enum: ['Inquiry', 'Site Visit', 'Negotiation', 'Reservation', 'Contract', 'Payment', 'Closed'],
    default: 'Inquiry'
  },
  stageHistory: [StageHistorySchema],
  probability: {
    type: Number,
    min: 0,
    max: 100,
    default: 10
  },
  estimatedValue: Number,
  expectedCloseDate: Date,
  agentNotes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Pipeline', PipelineSchema);