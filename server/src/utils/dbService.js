const mongoose = require('mongoose');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Table = require('../models/Table');
const Booking = require('../models/Booking');
const TableSlotLock = require('../models/TableSlotLock');
const inMemoryStore = require('../config/inMemoryStore');
const { generateDiscreteSlots, doTimeslotsOverlap } = require('./timeSlotUtils');

/**
 * Universal Database Service:
 * Routes operations to live MongoDB (via Mongoose) when connected,
 * or to the In-Memory Store when offline, ensuring 100% reliable execution.
 */

class DbService {
  isMemory() {
    return Boolean(global.isUsingInMemory);
  }

  // --- USERS ---
  async findUserByEmail(email) {
    if (this.isMemory()) {
      return inMemoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
    }
    return await User.findOne({ email: email.toLowerCase().trim() });
  }

  async findUserById(id) {
    if (this.isMemory()) {
      return inMemoryStore.users.find(u => u._id.toString() === id.toString()) || null;
    }
    return await User.findById(id).select('-passwordHash');
  }

  async createUser(userData) {
    if (this.isMemory()) {
      const user = {
        _id: new mongoose.Types.ObjectId(),
        ...userData,
        createdAt: new Date(),
        comparePassword: async function(cand) {
          const bcrypt = require('bcryptjs');
          return bcrypt.compare(cand, this.passwordHash);
        }
      };
      inMemoryStore.users.push(user);
      return user;
    }
    const user = new User(userData);
    await user.save();
    return user;
  }

  // --- RESTAURANTS ---
  async getAllRestaurants(filter = {}) {
    if (this.isMemory()) {
      let results = [...inMemoryStore.restaurants];
      if (filter.status) {
        results = results.filter(r => r.status === filter.status);
      }
      if (filter.cuisine) {
        const cRegex = filter.cuisine.$in ? filter.cuisine.$in[0] : null;
        if (cRegex) {
          results = results.filter(r => r.cuisine.some(c => cRegex.test(c)));
        }
      }
      if (filter.city) {
        results = results.filter(r => filter.city.test(r.city));
      }
      if (filter.search) {
        const regex = new RegExp(filter.search, 'i');
        results = results.filter(r =>
          regex.test(r.name) ||
          regex.test(r.description) ||
          regex.test(r.address) ||
          regex.test(r.city) ||
          r.cuisine.some(c => regex.test(c))
        );
      }
      return results;
    }

    const mFilter = { status: 'active' };
    if (filter.cuisine) mFilter.cuisine = filter.cuisine;
    if (filter.city) mFilter.city = filter.city;
    if (filter.search) {
      const regex = new RegExp(filter.search, 'i');
      mFilter.$or = [
        { name: regex },
        { description: regex },
        { cuisine: regex },
        { address: regex },
        { city: regex }
      ];
    }
    return await Restaurant.find(mFilter).populate('ownerId', 'name email phone').sort({ createdAt: -1 }).lean();
  }

  async findRestaurantById(id) {
    if (this.isMemory()) {
      return inMemoryStore.restaurants.find(r => r._id.toString() === id.toString()) || null;
    }
    return await Restaurant.findById(id).populate('ownerId', 'name email phone');
  }

  async getMyRestaurants(ownerId) {
    if (this.isMemory()) {
      return inMemoryStore.restaurants.filter(r => r.ownerId.toString() === ownerId.toString());
    }
    return await Restaurant.find({ ownerId }).sort({ createdAt: -1 });
  }

  async createRestaurant(restData) {
    if (this.isMemory()) {
      const rest = {
        _id: new mongoose.Types.ObjectId(),
        ...restData,
        createdAt: new Date()
      };
      inMemoryStore.restaurants.push(rest);
      return rest;
    }
    const rest = new Restaurant(restData);
    await rest.save();
    return rest;
  }

  async updateRestaurant(id, updateData) {
    if (this.isMemory()) {
      const rest = inMemoryStore.restaurants.find(r => r._id.toString() === id.toString());
      if (rest) {
        Object.assign(rest, updateData);
      }
      return rest;
    }
    return await Restaurant.findByIdAndUpdate(id, updateData, { new: true });
  }

  // --- TABLES ---
  async getTablesByRestaurant(restaurantId) {
    if (this.isMemory()) {
      return inMemoryStore.tables
        .filter(t => t.restaurantId.toString() === restaurantId.toString() && t.isActive)
        .sort((a, b) => a.tableNumber.localeCompare(b.tableNumber));
    }
    return await Table.find({ restaurantId, isActive: true }).sort({ tableNumber: 1 }).lean();
  }

  async findTableById(id) {
    if (this.isMemory()) {
      return inMemoryStore.tables.find(t => t._id.toString() === id.toString()) || null;
    }
    return await Table.findById(id);
  }

  async createTable(tableData) {
    if (this.isMemory()) {
      const table = {
        _id: new mongoose.Types.ObjectId(),
        ...tableData,
        createdAt: new Date()
      };
      inMemoryStore.tables.push(table);
      return table;
    }
    const table = new Table(tableData);
    await table.save();
    return table;
  }

  async updateTable(id, updateData) {
    if (this.isMemory()) {
      const table = inMemoryStore.tables.find(t => t._id.toString() === id.toString());
      if (table) Object.assign(table, updateData);
      return table;
    }
    return await Table.findByIdAndUpdate(id, updateData, { new: true });
  }

  async deleteTable(id) {
    if (this.isMemory()) {
      const idx = inMemoryStore.tables.findIndex(t => t._id.toString() === id.toString());
      if (idx !== -1) inMemoryStore.tables.splice(idx, 1);
      return true;
    }
    return await Table.findByIdAndDelete(id);
  }

  // --- BOOKINGS ---
  async checkTableAvailability(tableId, bookingDate, startTime, endTime, excludeBookingId = null) {
    let existingBookings = [];

    if (this.isMemory()) {
      existingBookings = inMemoryStore.bookings.filter(b =>
        b.tableId.toString() === tableId.toString() &&
        b.bookingDate === bookingDate &&
        ['pending', 'confirmed'].includes(b.status) &&
        (!excludeBookingId || b._id.toString() !== excludeBookingId.toString())
      );
    } else {
      const query = {
        tableId,
        bookingDate,
        status: { $in: ['pending', 'confirmed'] }
      };
      if (excludeBookingId) query._id = { $ne: excludeBookingId };
      existingBookings = await Booking.find(query).lean();
    }

    for (const booking of existingBookings) {
      if (doTimeslotsOverlap(startTime, endTime, booking.startTime, booking.endTime)) {
        return {
          isAvailable: false,
          conflictingBooking: booking
        };
      }
    }

    return { isAvailable: true, conflictingBooking: null };
  }

  async createBooking(bookingData) {
    if (this.isMemory()) {
      const booking = {
        _id: new mongoose.Types.ObjectId(),
        ...bookingData,
        status: bookingData.status || 'pending',
        createdAt: new Date()
      };
      inMemoryStore.bookings.push(booking);
      return this.populateBooking(booking);
    }
    const booking = new Booking(bookingData);
    await booking.save();
    return await Booking.findById(booking._id)
      .populate('customerId', 'name email phone')
      .populate('restaurantId', 'name address phone ownerId')
      .populate('tableId', 'tableNumber capacity locationType');
  }

  async acquireSlots(tableId, bookingDate, startTime, endTime, bookingId) {
    const slots = generateDiscreteSlots(startTime, endTime);

    if (this.isMemory()) {
      // Check if any slot is already locked
      for (const slot of slots) {
        const exists = inMemoryStore.tableSlotLocks.find(
          l => l.tableId.toString() === tableId.toString() && l.bookingDate === bookingDate && l.slot === slot
        );
        if (exists) {
          const err = new Error('This table has already been booked for an overlapping time slot. Please choose another table or time.');
          err.statusCode = 409;
          err.isConflict = true;
          err.code = 11000;
          throw err;
        }
      }

      // Lock slots
      for (const slot of slots) {
        inMemoryStore.tableSlotLocks.push({
          _id: new mongoose.Types.ObjectId(),
          tableId: tableId.toString(),
          bookingDate,
          slot,
          bookingId: bookingId.toString()
        });
      }
      return { success: true, slotCount: slots.length };
    }

    // Live MongoDB
    const { acquireAtomicSlots } = require('./doubleBookingGuard');
    return await acquireAtomicSlots(tableId, bookingDate, startTime, endTime, bookingId);
  }

  async releaseSlots(bookingId) {
    if (this.isMemory()) {
      inMemoryStore.tableSlotLocks = inMemoryStore.tableSlotLocks.filter(
        l => l.bookingId.toString() !== bookingId.toString()
      );
      return;
    }
    const { releaseAtomicSlots } = require('./doubleBookingGuard');
    await releaseAtomicSlots(bookingId);
  }

  async getCustomerBookings(customerId) {
    if (this.isMemory()) {
      const list = inMemoryStore.bookings.filter(b => b.customerId.toString() === customerId.toString());
      return list.map(b => this.populateBooking(b)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return await Booking.find({ customerId })
      .populate('restaurantId', 'name address phone imageUrl city')
      .populate('tableId', 'tableNumber capacity locationType')
      .sort({ createdAt: -1 });
  }

  async getRestaurantBookings(restaurantId, date = null, status = null) {
    if (this.isMemory()) {
      let list = inMemoryStore.bookings.filter(b => b.restaurantId.toString() === restaurantId.toString());
      if (date) list = list.filter(b => b.bookingDate === date);
      if (status) list = list.filter(b => b.status === status);
      return list.map(b => this.populateBooking(b)).sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));
    }
    const query = { restaurantId };
    if (date) query.bookingDate = date;
    if (status) query.status = status;
    return await Booking.find(query)
      .populate('customerId', 'name email phone')
      .populate('tableId', 'tableNumber capacity locationType')
      .sort({ bookingDate: 1, startTime: 1 });
  }

  async findBookingById(id) {
    if (this.isMemory()) {
      const b = inMemoryStore.bookings.find(b => b._id.toString() === id.toString());
      return b ? this.populateBooking(b) : null;
    }
    return await Booking.findById(id).populate('restaurantId').populate('customerId').populate('tableId');
  }

  async updateBookingStatus(id, status, reason = '') {
    if (this.isMemory()) {
      const b = inMemoryStore.bookings.find(b => b._id.toString() === id.toString());
      if (b) {
        b.status = status;
        if (reason) b.rejectionReason = reason;
        if (status === 'rejected' || status === 'cancelled') {
          await this.releaseSlots(b._id);
        }
      }
      return b ? this.populateBooking(b) : null;
    }
    const b = await Booking.findById(id).populate('restaurantId');
    if (!b) return null;
    b.status = status;
    if (reason) b.rejectionReason = reason;
    await b.save();
    if (status === 'rejected' || status === 'cancelled') {
      await this.releaseSlots(b._id);
    }
    return await Booking.findById(id)
      .populate('customerId', 'name email phone')
      .populate('restaurantId', 'name address phone')
      .populate('tableId', 'tableNumber capacity locationType');
  }

  populateBooking(b) {
    const cust = inMemoryStore.users.find(u => u._id.toString() === b.customerId.toString()) || {};
    const rest = inMemoryStore.restaurants.find(r => r._id.toString() === b.restaurantId.toString()) || {};
    const table = inMemoryStore.tables.find(t => t._id.toString() === b.tableId.toString()) || {};

    return {
      ...b,
      customerId: { _id: cust._id, name: cust.name, email: cust.email, phone: cust.phone },
      restaurantId: { _id: rest._id, name: rest.name, address: rest.address, phone: rest.phone, imageUrl: rest.imageUrl, city: rest.city, ownerId: rest.ownerId },
      tableId: { _id: table._id, tableNumber: table.tableNumber, capacity: table.capacity, locationType: table.locationType }
    };
  }
}

module.exports = new DbService();
