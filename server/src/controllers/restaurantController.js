const dbService = require('../utils/dbService');
const { processImageUpload } = require('../middleware/uploadMiddleware');

// GET /api/restaurants - Browse all restaurants with filters
async function getAllRestaurants(req, res) {
  try {
    const { search, cuisine, city, minCapacity } = req.query;
    const filter = { status: 'active' };

    if (cuisine && cuisine.trim()) {
      filter.cuisine = { $in: [new RegExp(cuisine.trim(), 'i')] };
    }

    if (city && city.trim()) {
      filter.city = new RegExp(city.trim(), 'i');
    }

    if (search && search.trim()) {
      filter.search = search.trim();
    }

    let restaurants = await dbService.getAllRestaurants(filter);

    // Filter by capacity if requested
    if (minCapacity && !isNaN(Number(minCapacity))) {
      const requiredCap = Number(minCapacity);
      const filtered = [];
      for (const r of restaurants) {
        const tables = await dbService.getTablesByRestaurant(r._id);
        if (tables.some(t => t.capacity >= requiredCap)) {
          filtered.push(r);
        }
      }
      restaurants = filtered;
    }

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (err) {
    console.error('[Get All Restaurants Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve restaurants.',
      error: err.message
    });
  }
}

// GET /api/restaurants/:id - Get single restaurant with tables
async function getRestaurantById(req, res) {
  try {
    const { id } = req.params;
    const restaurant = await dbService.findRestaurantById(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found.'
      });
    }

    const tables = await dbService.getTablesByRestaurant(id);

    const restObj = typeof restaurant.toObject === 'function' ? restaurant.toObject() : restaurant;

    return res.status(200).json({
      success: true,
      data: {
        ...restObj,
        tables
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve restaurant details.',
      error: err.message
    });
  }
}

// POST /api/restaurants - Create a new restaurant (Owner only)
async function createRestaurant(req, res) {
  try {
    const {
      name,
      description,
      cuisine,
      address,
      city,
      phone,
      openingTime,
      closingTime
    } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant name and address are required.'
      });
    }

    let cuisineArray = [];
    if (cuisine) {
      cuisineArray = Array.isArray(cuisine)
        ? cuisine
        : cuisine.split(',').map(c => c.trim()).filter(Boolean);
    }

    let imageData = {
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      imagePublicId: ''
    };

    if (req.file) {
      imageData = await processImageUpload(req.file);
    } else if (req.body.imageUrl) {
      imageData.imageUrl = req.body.imageUrl;
    }

    const restaurant = await dbService.createRestaurant({
      ownerId: req.user._id,
      name: name.trim(),
      description: description ? description.trim() : '',
      cuisine: cuisineArray,
      address: address.trim(),
      city: city ? city.trim() : 'Karachi',
      phone: phone ? phone.trim() : '',
      openingTime: openingTime || '11:00',
      closingTime: closingTime || '23:00',
      imageUrl: imageData.imageUrl,
      imagePublicId: imageData.imagePublicId,
      status: 'active'
    });

    return res.status(201).json({
      success: true,
      message: 'Restaurant created successfully',
      data: restaurant
    });
  } catch (err) {
    console.error('[Create Restaurant Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create restaurant.',
      error: err.message
    });
  }
}

// PUT /api/restaurants/:id - Update restaurant (Owner only with ownership check)
async function updateRestaurant(req, res) {
  try {
    const { id } = req.params;
    const restaurant = await dbService.findRestaurantById(id);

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

    const updateData = {};
    const { name, description, cuisine, address, city, phone, openingTime, closingTime, status } = req.body;

    if (name) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (address) updateData.address = address.trim();
    if (city) updateData.city = city.trim();
    if (phone !== undefined) updateData.phone = phone.trim();
    if (openingTime) updateData.openingTime = openingTime;
    if (closingTime) updateData.closingTime = closingTime;
    if (status) updateData.status = status;

    if (cuisine) {
      updateData.cuisine = Array.isArray(cuisine)
        ? cuisine
        : cuisine.split(',').map(c => c.trim()).filter(Boolean);
    }

    if (req.file) {
      const imageData = await processImageUpload(req.file);
      updateData.imageUrl = imageData.imageUrl;
      updateData.imagePublicId = imageData.imagePublicId;
    } else if (req.body.imageUrl) {
      updateData.imageUrl = req.body.imageUrl;
    }

    const updated = await dbService.updateRestaurant(id, updateData);

    return res.status(200).json({
      success: true,
      message: 'Restaurant updated successfully',
      data: updated
    });
  } catch (err) {
    console.error('[Update Restaurant Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update restaurant.',
      error: err.message
    });
  }
}

// GET /api/restaurants/owner/my - Get all restaurants owned by the authenticated owner
async function getMyRestaurants(req, res) {
  try {
    const restaurants = await dbService.getMyRestaurants(req.user._id);
    return res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch your restaurants.',
      error: err.message
    });
  }
}

module.exports = {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  getMyRestaurants
};
