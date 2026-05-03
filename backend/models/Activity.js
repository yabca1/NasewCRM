const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  activityId: {
    type: String,
    unique: true,
    required: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['Call', 'Email', 'Site Visit', 'Meeting', 'Follow-up', 'Document Submission', 'Payment Reminder'],
    required: true
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  scheduledTime: String,
  duration: Number,
  location: String,
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
    default: 'Scheduled'
  },
  notes: String,
  outcome: String,
  reminderSent: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Activity', ActivitySchema);