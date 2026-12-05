const express = require('express');
const router = express.Router();
const {
  createBooking,
  getCustomerBookings,
  getRestaurantBookings,
  updateBookingStatus
} = require('../controllers/bookingController');
const { verifyToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Customer create booking
router.post('/', verifyToken, createBooking);

// Customer get personal bookings
router.get('/my', verifyToken, getCustomerBookings);

// Owner get restaurant bookings
router.get('/restaurant/:restaurantId', verifyToken, requireRole(['owner', 'admin']), getRestaurantBookings);

// Update booking status (owner approve/reject/complete, customer cancel)
router.patch('/:id/status', verifyToken, updateBookingStatus);

module.exports = router;
