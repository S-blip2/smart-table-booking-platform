const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer ID is required'],
    index: true
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: [true, 'Restaurant ID is required'],
    index: true
  },
  tableId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: [true, 'Table ID is required'],
    index: true
  },
  partySize: {
    type: Number,
    required: [true, 'Party size is required'],
    min: [1, 'Party size must be at least 1']
  },
  bookingDate: {
    type: String, // Format: YYYY-MM-DD
    required: [true, 'Booking date is required'],
    index: true
  },
  startTime: {
    type: String, // Format: HH:mm (24-hr)
    required: [true, 'Start time is required']
  },
  endTime: {
    type: String, // Format: HH:mm (24-hr)
    required: [true, 'End time is required']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected', 'completed', 'cancelled'],
    default: 'pending',
    index: true
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to quickly find reservations for a table on a date
bookingSchema.index({ tableId: 1, bookingDate: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
