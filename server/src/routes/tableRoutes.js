const express = require('express');
const router = express.Router();
const {
  getTablesByRestaurant,
  createTable,
  updateTable,
  deleteTable
} = require('../controllers/tableController');
const { verifyToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Get tables for a restaurant (open to all authenticated & public viewers for booking)
router.get('/restaurant/:restaurantId', getTablesByRestaurant);

// Owner routes
router.post('/', verifyToken, requireRole(['owner', 'admin']), createTable);
router.put('/:id', verifyToken, requireRole(['owner', 'admin']), updateTable);
router.delete('/:id', verifyToken, requireRole(['owner', 'admin']), deleteTable);

module.exports = router;
