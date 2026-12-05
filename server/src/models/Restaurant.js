const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Owner ID is required'],
    index: true
  },
  name: {
    type: String,
    required: [true, 'Restaurant name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  cuisine: {
    type: [String],
    default: []
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  city: {
    type: String,
    default: 'Karachi',
    trim: true
  },
  phone: {
    type: String,
    default: '',
    trim: true
  },
  openingTime: {
    type: String,
    default: '11:00', // HH:mm format
    trim: true
  },
  closingTime: {
    type: String,
    default: '23:00', // HH:mm format
    trim: true
  },
  imageUrl: {
    type: String,
    default: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
  },
  imagePublicId: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'inactive'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Text index for search
restaurantSchema.index({ name: 'text', description: 'text', cuisine: 'text', city: 'text' });

module.exports = mongoose.model('Restaurant', restaurantSchema);
