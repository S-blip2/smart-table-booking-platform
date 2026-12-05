const express = require('express');
const router = express.Router();
const {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  getMyRestaurants
} = require('../controllers/restaurantController');
const { verifyToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getAllRestaurants);
router.get('/owner/my', verifyToken, requireRole(['owner', 'admin']), getMyRestaurants);
router.get('/:id', getRestaurantById);

// Owner routes
router.post('/', verifyToken, requireRole(['owner', 'admin']), upload.single('image'), createRestaurant);
router.put('/:id', verifyToken, requireRole(['owner', 'admin']), upload.single('image'), updateRestaurant);

module.exports = router;
