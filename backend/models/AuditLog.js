// backend/models/AuditLog.js
const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  logId: {
    type: String,
    unique: true,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: ['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'APPROVE', 'REJECT', 'LOGIN', 'LOGOUT'],
    required: true
  },
  entityType: {
    type: String,
    enum: ['User', 'Client', 'Property', 'Contract', 'Payment', 'Pipeline', 'Activity'],
    required: true
  },
  entityId: String,
  oldValues: mongoose.Schema.Types.Mixed,
  newValues: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

AuditLogSchema.index({ timestamp: -1 });
AuditLogSchema.index({ userId: 1, action: 1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);