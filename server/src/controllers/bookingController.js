const dbService = require('../utils/dbService');
const { isValidDateString, timeToMinutes } = require('../utils/timeSlotUtils');

// Helper to access Socket.io instance from Express app
function getIO(req) {
  return req.app.get('io');
}

// POST /api/bookings - Create new booking with strict double-booking & concurrency protection
async function createBooking(req, res) {
  let createdBookingId = null;
  try {
    const {
      restaurantId,
      tableId,
      partySize,
      bookingDate,
      startTime,
      endTime,
      notes
    } = req.body;

    const customerId = req.user._id;

    // 1. Validation
    if (!restaurantId || !tableId || !partySize || !bookingDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'All booking fields (restaurant, table, party size, date, start time, end time) are required.'
      });
    }

    if (!isValidDateString(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking date format. Expected YYYY-MM-DD.'
      });
    }

    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time.'
      });
    }

    // 2. Verify Table exists, belongs to Restaurant, and can accommodate party size
    const table = await dbService.findTableById(tableId);
    if (!table || table.restaurantId.toString() !== restaurantId.toString() || !table.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Table not found or currently inactive in this restaurant.'
      });
    }

    if (table.capacity < Number(partySize)) {
      return res.status(400).json({
        success: false,
        message: `This table only seats up to ${table.capacity} guests. Selected party size: ${partySize}.`
      });
    }

    // 3. First layer: Check overlapping active bookings
    const { isAvailable, conflictingBooking } = await dbService.checkTableAvailability(
      tableId,
      bookingDate,
      startTime,
      endTime
    );

    if (!isAvailable) {
      return res.status(409).json({
        success: false,
        message: 'This table has already been booked for an overlapping time slot. Please choose another table or time.',
        conflict: {
          startTime: conflictingBooking.startTime,
          endTime: conflictingBooking.endTime,
          status: conflictingBooking.status
        }
      });
    }

    // 4. Create booking
    const booking = await dbService.createBooking({
      customerId,
      restaurantId,
      tableId,
      partySize: Number(partySize),
      bookingDate,
      startTime,
      endTime,
      notes: notes ? notes.trim() : '',
      status: 'pending'
    });
    createdBookingId = booking._id;

    // 5. Second layer: Acquire atomic discrete slot locks
    try {
      await dbService.acquireSlots(tableId, bookingDate, startTime, endTime, booking._id);
    } catch (lockError) {
      // Rollback on duplicate slot conflict
      if (createdBookingId) {
        if (dbService.isMemory()) {
          const inMemoryStore = require('../config/inMemoryStore');
          const idx = inMemoryStore.bookings.findIndex(b => b._id.toString() === createdBookingId.toString());
          if (idx !== -1) inMemoryStore.bookings.splice(idx, 1);
        } else {
          const Booking = require('../models/Booking');
          await Booking.findByIdAndDelete(createdBookingId).catch(() => {});
        }
      }

      return res.status(409).json({
        success: false,
        message: lockError.message || 'Table was concurrently booked by another customer. Please select another slot.',
        isConflict: true
      });
    }

    // 6. Real-time notifications via Socket.io
    const io = getIO(req);
    if (io) {
      const ownerId = booking.restaurantId?.ownerId || '';
      io.to(`restaurant_${restaurantId}`).emit('booking:newRequest', booking);
      if (ownerId) io.to(`owner_${ownerId}`).emit('booking:newRequest', booking);

      io.emit('table:availabilityChanged', {
        restaurantId,
        tableId,
        bookingDate,
        startTime,
        endTime,
        status: 'pending'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Booking request placed successfully and is awaiting restaurant confirmation.',
      data: booking
    });
  } catch (err) {
    console.error('[Create Booking Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process booking.',
      error: err.message
    });
  }
}

// GET /api/bookings/my - Get personal bookings for the logged-in customer
async function getCustomerBookings(req, res) {
  try {
    const customerId = req.user._id;
    const bookings = await dbService.getCustomerBookings(customerId);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    console.error('[Get Customer Bookings Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve bookings.',
      error: err.message
    });
  }
}

// GET /api/bookings/restaurant/:restaurantId - Get bookings for a restaurant (Owner or Admin)
async function getRestaurantBookings(req, res) {
  try {
    const { restaurantId } = req.params;
    const { date, status } = req.query;

    const restaurant = await dbService.findRestaurantById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found.'
      });
    }

    const ownerIdStr = restaurant.ownerId._id ? restaurant.ownerId._id.toString() : restaurant.ownerId.toString();
    if (ownerIdStr !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not own this restaurant.'
      });
    }

    const bookings = await dbService.getRestaurantBookings(restaurantId, date, status);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch restaurant bookings.',
      error: err.message
    });
  }
}

// PATCH /api/bookings/:id/status - Update booking status
async function updateBookingStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const validStatuses = ['pending', 'confirmed', 'rejected', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of [${validStatuses.join(', ')}].`
      });
    }

    const booking = await dbService.findBookingById(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    const customerIdStr = booking.customerId._id ? booking.customerId._id.toString() : booking.customerId.toString();
    const ownerIdStr = booking.restaurantId?.ownerId?._id
      ? booking.restaurantId.ownerId._id.toString()
      : (booking.restaurantId?.ownerId ? booking.restaurantId.ownerId.toString() : '');

    const isCustomer = customerIdStr === req.user._id.toString();
    const isOwner = ownerIdStr === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You cannot modify this booking.'
      });
    }

    if (isCustomer && !isOwner && !isAdmin && status !== 'cancelled') {
      return res.status(403).json({
        success: false,
        message: 'Customers are only permitted to cancel their booking.'
      });
    }

    const updatedBooking = await dbService.updateBookingStatus(id, status, rejectionReason);

    // Socket.io Real-time notifications
    const io = getIO(req);
    if (io && updatedBooking) {
      io.to(`user_${customerIdStr}`).emit('booking:statusChanged', updatedBooking);
      io.to(`restaurant_${updatedBooking.restaurantId?._id}`).emit('booking:statusChanged', updatedBooking);

      if (status === 'rejected' || status === 'cancelled') {
        io.emit('table:availabilityChanged', {
          restaurantId: updatedBooking.restaurantId?._id,
          tableId: updatedBooking.tableId?._id,
          bookingDate: updatedBooking.bookingDate,
          released: true
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: updatedBooking
    });
  } catch (err) {
    console.error('[Update Booking Status Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update booking status.',
      error: err.message
    });
  }
}

module.exports = {
  createBooking,
  getCustomerBookings,
  getRestaurantBookings,
  updateBookingStatus
};
