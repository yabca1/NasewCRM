const mongoose = require('mongoose');

const ContractSchema = new mongoose.Schema({
  contractNumber: {
    type: String,
    unique: true,
    required: true
  },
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
  terms: {
    salePrice: Number,
    paymentPlan: String,
    specialConditions: String,
    possessionDate: Date
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending Approval', 'Approved', 'Signed', 'Completed', 'Cancelled'],
    default: 'Draft'
  },
  documents: [{
    fileName: String,
    fileUrl: String,
    version: Number,
    uploadedAt: Date,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  signedDate: Date,
  expiryDate: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: Date,
  approvalComments: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Contract', ContractSchema);