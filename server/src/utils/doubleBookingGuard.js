const Booking = require('../models/Booking');
const TableSlotLock = require('../models/TableSlotLock');
const { doTimeslotsOverlap, generateDiscreteSlots } = require('./timeSlotUtils');

/**
 * Check if a table has an existing pending or confirmed booking that overlaps with the requested window.
 */
async function checkTableAvailability(tableId, bookingDate, startTime, endTime, excludeBookingId = null) {
  const query = {
    tableId,
    bookingDate,
    status: { $in: ['pending', 'confirmed'] }
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const existingBookings = await Booking.find(query).lean();

  for (const booking of existingBookings) {
    if (doTimeslotsOverlap(startTime, endTime, booking.startTime, booking.endTime)) {
      return {
        isAvailable: false,
        conflictingBooking: booking
      };
    }
  }

  return {
    isAvailable: true,
    conflictingBooking: null
  };
}

/**
 * Acquire discrete slot locks for a booking to guarantee strict concurrency safety.
 * If two requests race to book the same table for overlapping slots, MongoDB's unique
 * compound index will trigger E11000 for one of them, ensuring atomic isolation.
 */
async function acquireAtomicSlots(tableId, bookingDate, startTime, endTime, bookingId) {
  const slots = generateDiscreteSlots(startTime, endTime);
  const insertedLocks = [];

  try {
    for (const slot of slots) {
      const lock = new TableSlotLock({
        tableId,
        bookingDate,
        slot,
        bookingId
      });
      await lock.save();
      insertedLocks.push(lock._id);
    }
    return { success: true, slotCount: slots.length };
  } catch (err) {
    // If a duplicate key error (11000) or any error occurs, rollback any locks inserted in this call
    if (insertedLocks.length > 0) {
      await TableSlotLock.deleteMany({ _id: { $in: insertedLocks } }).catch(() => {});
    }

    if (err.code === 11000) {
      const conflictError = new Error('This table has already been booked for an overlapping time slot. Please choose another table or time.');
      conflictError.statusCode = 409;
      conflictError.isConflict = true;
      throw conflictError;
    }
    throw err;
  }
}

/**
 * Release all slot locks held by a booking (used when cancelled, rejected, or completed).
 */
async function releaseAtomicSlots(bookingId) {
  if (!bookingId) return;
  await TableSlotLock.deleteMany({ bookingId });
}

module.exports = {
  checkTableAvailability,
  acquireAtomicSlots,
  releaseAtomicSlots
};
