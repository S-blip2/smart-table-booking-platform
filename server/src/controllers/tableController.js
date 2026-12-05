const dbService = require('../utils/dbService');

// GET /api/tables/restaurant/:restaurantId - Get tables, optionally annotated with slot availability
async function getTablesByRestaurant(req, res) {
  try {
    const { restaurantId } = req.params;
    const { bookingDate, startTime, endTime, partySize } = req.query;

    const tables = await dbService.getTablesByRestaurant(restaurantId);

    // If date/time provided, dynamically calculate availability for each table
    if (bookingDate && startTime && endTime) {
      const tablesWithAvailability = await Promise.all(
        tables.map(async (table) => {
          const { isAvailable, conflictingBooking } = await dbService.checkTableAvailability(
            table._id,
            bookingDate,
            startTime,
            endTime
          );

          const matchesPartySize = partySize ? table.capacity >= Number(partySize) : true;

          return {
            ...table,
            isAvailable,
            matchesPartySize,
            isSelectable: isAvailable && matchesPartySize,
            conflictingBooking: conflictingBooking ? {
              startTime: conflictingBooking.startTime,
              endTime: conflictingBooking.endTime,
              status: conflictingBooking.status
            } : null
          };
        })
      );

      return res.status(200).json({
        success: true,
        count: tablesWithAvailability.length,
        data: tablesWithAvailability
      });
    }

    return res.status(200).json({
      success: true,
      count: tables.length,
      data: tables
    });
  } catch (err) {
    console.error('[Get Tables Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve tables.',
      error: err.message
    });
  }
}

// POST /api/tables - Add table to a restaurant (Owner only)
async function createTable(req, res) {
  try {
    const { restaurantId, tableNumber, capacity, locationType, isActive } = req.body;

    if (!restaurantId || !tableNumber || !capacity) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID, table number, and capacity are required.'
      });
    }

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

    const existingTables = await dbService.getTablesByRestaurant(restaurantId);
    const hasDuplicate = existingTables.some(t => t.tableNumber.toLowerCase() === tableNumber.toString().trim().toLowerCase());
    if (hasDuplicate) {
      return res.status(400).json({
        success: false,
        message: `Table number "${tableNumber}" already exists in this restaurant.`
      });
    }

    const table = await dbService.createTable({
      restaurantId,
      tableNumber: tableNumber.toString().trim(),
      capacity: Number(capacity),
      locationType: locationType || 'indoor',
      isActive: isActive !== undefined ? isActive : true
    });

    return res.status(201).json({
      success: true,
      message: 'Table created successfully',
      data: table
    });
  } catch (err) {
    console.error('[Create Table Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create table.',
      error: err.message
    });
  }
}

// PUT /api/tables/:id - Update table (Owner only)
async function updateTable(req, res) {
  try {
    const { id } = req.params;
    const { tableNumber, capacity, locationType, isActive } = req.body;

    const table = await dbService.findTableById(id);
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found.'
      });
    }

    const restaurant = await dbService.findRestaurantById(table.restaurantId);
    const ownerIdStr = restaurant.ownerId._id ? restaurant.ownerId._id.toString() : restaurant.ownerId.toString();
    if (ownerIdStr !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not own this restaurant.'
      });
    }

    const updateData = {};
    if (tableNumber) updateData.tableNumber = tableNumber.toString().trim();
    if (capacity !== undefined) updateData.capacity = Number(capacity);
    if (locationType) updateData.locationType = locationType;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updated = await dbService.updateTable(id, updateData);

    return res.status(200).json({
      success: true,
      message: 'Table updated successfully',
      data: updated
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update table.',
      error: err.message
    });
  }
}

// DELETE /api/tables/:id - Delete or deactivate table (Owner only)
async function deleteTable(req, res) {
  try {
    const { id } = req.params;
    const table = await dbService.findTableById(id);
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found.'
      });
    }

    const restaurant = await dbService.findRestaurantById(table.restaurantId);
    const ownerIdStr = restaurant.ownerId._id ? restaurant.ownerId._id.toString() : restaurant.ownerId.toString();
    if (ownerIdStr !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not own this restaurant.'
      });
    }

    await dbService.deleteTable(id);

    return res.status(200).json({
      success: true,
      message: 'Table deleted successfully'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete table.',
      error: err.message
    });
  }
}

module.exports = {
  getTablesByRestaurant,
  createTable,
  updateTable,
  deleteTable
};
