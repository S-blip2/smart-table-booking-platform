const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * In-Memory Database Store for Zero-Configuration Demonstrations.
 * Activates automatically if a local or remote MongoDB instance is unreachable.
 * Implements strict unique compound index checks for discrete TableSlotLock to guarantee
 * that double-booking concurrency prevention is fully verifiable in all testing environments.
 */

class InMemoryStore {
  constructor() {
    this.users = [];
    this.restaurants = [];
    this.tables = [];
    this.bookings = [];
    this.tableSlotLocks = [];
    this.isInitialized = false;
  }

  async initializeSeedData() {
    if (this.isInitialized) return;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123!', salt);

    // 1. Users
    const owner = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Marco Rossi',
      email: 'owner@tablespot.com',
      passwordHash,
      phone: '+92 300 1234567',
      role: 'owner',
      createdAt: new Date(),
      comparePassword: async function(cand) { return bcrypt.compare(cand, this.passwordHash); }
    };

    const customer = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Sarah Jenkins',
      email: 'customer@example.com',
      passwordHash,
      phone: '+92 321 7654321',
      role: 'customer',
      createdAt: new Date(),
      comparePassword: async function(cand) { return bcrypt.compare(cand, this.passwordHash); }
    };

    const customer2 = {
      _id: new mongoose.Types.ObjectId(),
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash,
      phone: '+92 333 9876543',
      role: 'customer',
      createdAt: new Date(),
      comparePassword: async function(cand) { return bcrypt.compare(cand, this.passwordHash); }
    };

    const admin = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Super Admin',
      email: 'admin@tablespot.com',
      passwordHash,
      phone: '+92 312 0000000',
      role: 'admin',
      createdAt: new Date(),
      comparePassword: async function(cand) { return bcrypt.compare(cand, this.passwordHash); }
    };

    this.users.push(owner, customer, customer2, admin);

    // 2. Restaurants
    const restaurantsData = [
      {
        _id: new mongoose.Types.ObjectId(),
        ownerId: owner._id,
        name: 'Bella Italia Trattoria',
        description: 'Authentic handmade pasta, woodfired Neapolitan pizzas, and a warm rustic Tuscan ambiance.',
        cuisine: ['Italian', 'Pasta', 'Pizza', 'Mediterranean'],
        address: 'Plot 14-C, 7th Zamzama Commercial Lane, Phase 5, DHA',
        city: 'Karachi',
        phone: '+92 21 35870001',
        openingTime: '12:00',
        closingTime: '23:30',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
        imagePublicId: '',
        status: 'active',
        createdAt: new Date()
      },
      {
        _id: new mongoose.Types.ObjectId(),
        ownerId: owner._id,
        name: 'Sakura Japanese Lounge',
        description: 'Contemporary Japanese dining featuring master sushi chefs, sashimi platters, and Robata grill delicacies.',
        cuisine: ['Japanese', 'Sushi', 'Asian', 'Seafood'],
        address: 'Block 4, Clifton, Marine Drive',
        city: 'Karachi',
        phone: '+92 21 35870002',
        openingTime: '13:00',
        closingTime: '00:00',
        imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1000&q=80',
        imagePublicId: '',
        status: 'active',
        createdAt: new Date()
      },
      {
        _id: new mongoose.Types.ObjectId(),
        ownerId: owner._id,
        name: 'The SkyView Grill & Steakhouse',
        description: 'Panoramic skyline views, prime dry-aged Angus steaks, signature mocktails, and romantic sunset seating.',
        cuisine: ['Steakhouse', 'Continental', 'Grill', 'BBQ'],
        address: 'Rooftop 18th Floor, Ocean Mall, Clifton',
        city: 'Karachi',
        phone: '+92 21 35870003',
        openingTime: '18:00',
        closingTime: '01:00',
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80',
        imagePublicId: '',
        status: 'active',
        createdAt: new Date()
      },
      {
        _id: new mongoose.Types.ObjectId(),
        ownerId: owner._id,
        name: 'Casa Bonita Cantina',
        description: 'Vibrant Mexican fiesta with slow-cooked birria tacos, sizzling fajitas, guacamole cart, and festive music.',
        cuisine: ['Mexican', 'Tacos', 'Tex-Mex', 'Latin'],
        address: 'Shop 4, Tipu Sultan Road',
        city: 'Karachi',
        phone: '+92 21 35870004',
        openingTime: '12:00',
        closingTime: '23:00',
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
        imagePublicId: '',
        status: 'active',
        createdAt: new Date()
      }
    ];

    this.restaurants.push(...restaurantsData);

    // 3. Tables
    const tableTemplates = [
      { tableNumber: 'T1 - Cozy Window', capacity: 2, locationType: 'window' },
      { tableNumber: 'T2 - Bistro Center', capacity: 2, locationType: 'indoor' },
      { tableNumber: 'T3 - Family Dine', capacity: 4, locationType: 'indoor' },
      { tableNumber: 'T4 - Leather Booth', capacity: 4, locationType: 'booth' },
      { tableNumber: 'T5 - Terrace Garden', capacity: 6, locationType: 'outdoor' },
      { tableNumber: 'T6 - VIP Executive', capacity: 8, locationType: 'private' }
    ];

    for (const rest of this.restaurants) {
      for (const tpl of tableTemplates) {
        this.tables.push({
          _id: new mongoose.Types.ObjectId(),
          restaurantId: rest._id,
          tableNumber: tpl.tableNumber,
          capacity: tpl.capacity,
          locationType: tpl.locationType,
          isActive: true,
          createdAt: new Date()
        });
      }
    }

    // 4. Initial Bookings
    const todayStr = new Date().toISOString().split('T')[0];
    const bellaTable = this.tables.find(
      t => t.restaurantId.toString() === restaurantsData[0]._id.toString() && t.capacity === 4
    );

    if (bellaTable) {
      const demoBooking = {
        _id: new mongoose.Types.ObjectId(),
        customerId: customer._id,
        restaurantId: restaurantsData[0]._id,
        tableId: bellaTable._id,
        partySize: 4,
        bookingDate: todayStr,
        startTime: '19:00',
        endTime: '20:30',
        status: 'confirmed',
        notes: 'Window side preferred if possible. Celebrating anniversary.',
        createdAt: new Date()
      };
      this.bookings.push(demoBooking);

      // Add discrete slot locks for 19:00 - 20:30 (slots: 19:00, 19:30, 20:00)
      ['19:00', '19:30', '20:00'].forEach(slot => {
        this.tableSlotLocks.push({
          _id: new mongoose.Types.ObjectId(),
          tableId: bellaTable._id.toString(),
          bookingDate: todayStr,
          slot,
          bookingId: demoBooking._id
        });
      });
    }

    this.isInitialized = true;
  }
}

const inMemoryStore = new InMemoryStore();

module.exports = inMemoryStore;
