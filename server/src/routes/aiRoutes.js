const express = require('express');
const router = express.Router();
const { recommendRestaurants } = require('../controllers/aiController');

// Public / Customer AI recommendations endpoint
router.post('/recommend', recommendRestaurants);

module.exports = router;
