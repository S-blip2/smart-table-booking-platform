const mongoose = require('mongoose');

/**
 * TableSlotLock enforces atomic double-booking prevention at the database level.
 * Each 30-minute interval of a booking is represented as an atomic lock.
 * The compound unique index guarantees that two concurrent requests for overlapping
 * times on the same table CANNOT both succeed; one will trigger an E11000 duplicate key error
 * and receive a clean 409 Conflict.
 */
const tableSlotLockSchema = new mongoose.Schema({
  tableId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true,
    index: true
  },
  bookingDate: {
    type: String, // YYYY-MM-DD
    required: true,
    index: true
  },
  slot: {
    type: String, // HH:mm (e.g., "19:00", "19:30")
    required: true
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Enforce atomic uniqueness per table, date, and discrete time slot
tableSlotLockSchema.index({ tableId: 1, bookingDate: 1, slot: 1 }, { unique: true });

module.exports = mongoose.model('TableSlotLock', tableSlotLockSchema);
