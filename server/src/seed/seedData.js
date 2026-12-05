const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const { connectDB, closeDB } = require('../config/db');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Table = require('../models/Table');
const Booking = require('../models/Booking');
const TableSlotLock = require('../models/TableSlotLock');
const { acquireAtomicSlots } = require('../utils/doubleBookingGuard');

async function seed() {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();

    if (global.isUsingInMemory) {
      console.log('=============================================');
      console.log(' IN-MEMORY DATABASE INITIALIZED & SEEDED!');
      console.log(' (Provide a live MONGODB_URI in .env to seed a real MongoDB)');
      console.log('=============================================');
      console.log('Sample Logins:');
      console.log(' 1. Restaurant Owner : owner@tablespot.com    / Password123!');
      console.log(' 2. Customer 1       : customer@example.com / Password123!');
      console.log(' 3. Customer 2       : john@example.com     / Password123!');
      console.log(' 4. Admin            : admin@tablespot.com  / Password123!');
      console.log('=============================================');
      process.exit(0);
    }

    console.log('[Seed] Clearing existing collections in MongoDB...');
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await Table.deleteMany({});
    await Booking.deleteMany({});
    await TableSlotLock.deleteMany({});

    console.log('[Seed] Hashing passwords...');
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123!', salt);

    console.log('[Seed] Creating demo users...');
    const owner = await User.create({
      name: 'Marco Rossi',
      email: 'owner@tablespot.com',
      passwordHash,
      phone: '+92 300 1234567',
      role: 'owner'
    });

    const customer = await User.create({
      name: 'Sarah Jenkins',
      email: 'customer@example.com',
      passwordHash,
      phone: '+92 321 7654321',
      role: 'customer'
    });

    const customer2 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash,
      phone: '+92 333 9876543',
      role: 'customer'
    });

    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@tablespot.com',
      passwordHash,
      phone: '+92 312 0000000',
      role: 'admin'
    });

    console.log('[Seed] Creating sample restaurants...');
    const restaurantsData = [
      {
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
        status: 'active'
      },
      {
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
        status: 'active'
      },
      {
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
        status: 'active'
      },
      {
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
        status: 'active'
      }
    ];

    const createdRestaurants = await Restaurant.insertMany(restaurantsData);

    console.log('[Seed] Creating tables for each restaurant...');
    const tableTemplates = [
      { tableNumber: 'T1 - Cozy Window', capacity: 2, locationType: 'window' },
      { tableNumber: 'T2 - Bistro Center', capacity: 2, locationType: 'indoor' },
      { tableNumber: 'T3 - Family Dine', capacity: 4, locationType: 'indoor' },
      { tableNumber: 'T4 - Leather Booth', capacity: 4, locationType: 'booth' },
      { tableNumber: 'T5 - Terrace Garden', capacity: 6, locationType: 'outdoor' },
      { tableNumber: 'T6 - VIP Executive', capacity: 8, locationType: 'private' }
    ];

    let allCreatedTables = [];
    for (const rest of createdRestaurants) {
      const restTables = tableTemplates.map(t => ({
        ...t,
        restaurantId: rest._id,
        isActive: true
      }));
      const tables = await Table.insertMany(restTables);
      allCreatedTables.push(...tables);
    }

    console.log('[Seed] Creating initial demonstration bookings...');
    const bellaItalia = createdRestaurants[0];
    const bellaTable = allCreatedTables.find(
      t => t.restaurantId.toString() === bellaItalia._id.toString() && t.capacity === 4
    );

    // Today's date YYYY-MM-DD
    const todayStr = new Date().toISOString().split('T')[0];

    const booking1 = await Booking.create({
      customerId: customer._id,
      restaurantId: bellaItalia._id,
      tableId: bellaTable._id,
      partySize: 4,
      bookingDate: todayStr,
      startTime: '19:00',
      endTime: '20:30',
      status: 'confirmed',
      notes: 'Window side preferred if possible. Celebrating anniversary.'
    });

    // Acquire atomic slot locks for confirmed booking
    await acquireAtomicSlots(bellaTable._id, todayStr, '19:00', '20:30', booking1._id);

    // Another pending booking for customer 2 at Sakura
    const sakura = createdRestaurants[1];
    const sakuraTable = allCreatedTables.find(
      t => t.restaurantId.toString() === sakura._id.toString() && t.capacity === 2
    );

    const booking2 = await Booking.create({
      customerId: customer2._id,
      restaurantId: sakura._id,
      tableId: sakuraTable._id,
      partySize: 2,
      bookingDate: todayStr,
      startTime: '20:00',
      endTime: '21:30',
      status: 'pending',
      notes: 'First time visiting, eager to try the Chef Omakase.'
    });

    await acquireAtomicSlots(sakuraTable._id, todayStr, '20:00', '21:30', booking2._id);

    console.log('=============================================');
    console.log(' DATABASE SEEDED SUCCESSFULLY!');
    console.log('=============================================');
    console.log('Sample Logins:');
    console.log(' 1. Restaurant Owner : owner@tablespot.com    / Password123!');
    console.log(' 2. Customer 1       : customer@example.com / Password123!');
    console.log(' 3. Customer 2       : john@example.com     / Password123!');
    console.log(' 4. Admin            : admin@tablespot.com  / Password123!');
    console.log('=============================================');

    await closeDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]', err);
    process.exit(1);
  }
}

seed();
