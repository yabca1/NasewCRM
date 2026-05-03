const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  paymentId: {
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
  transactionType: {
    type: String,
    enum: ['Reservation', 'Booking', 'Down Payment', 'Installment', 'Final Settlement'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  dueDate: Date,
  paymentDate: Date,
  status: {
    type: String,
    enum: ['Pending', 'Paid', 'Partially Paid', 'Overdue', 'Cancelled'],
    default: 'Pending'
  },
  paymentMethod: {
    type: String,
    enum: ['Bank Transfer', 'Cash', 'Cheque', 'Mobile Money']
  },
  receiptReference: String,
  paymentEvidence: [{
    fileName: String,
    fileUrl: String,
    uploadedAt: Date
  }],
  validatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  validationDate: Date,
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Payment', PaymentSchema);