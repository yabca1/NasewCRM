const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  propertyId: {
    type: String,
    unique: true,
    required: true
  },
  propertyType: {
    type: String,
    enum: ['Apartment', 'Villa', 'Townhouse', 'Commercial', 'Land', 'Office'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  location: {
    address: String,
    city: String,
    subCity: String,
    woreda: String
  },
  size: {
    type: Number,
    comment: 'Area in square meters'
  },
  price: {
    type: Number,
    required: true
  },
  bedrooms: Number,
  bathrooms: Number,
  status: {
    type: String,
    enum: ['Available', 'Reserved', 'Booked', 'Sold', 'Under Maintenance'],
    default: 'Available'
  },
  amenities: [String],
  images: [{
    url: String,
    caption: String,
    isPrimary: Boolean
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Property', PropertySchema);