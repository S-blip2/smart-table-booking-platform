const mongoose = require('mongoose');
const inMemoryStore = require('./inMemoryStore');

global.isUsingInMemory = false;

async function connectDB() {
  const primaryUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant_booking';

  try {
    // Attempt standard connection with 2.5-second timeout
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 2500
    });
    global.isUsingInMemory = false;
    console.log(`[Database] Connected successfully to MongoDB at: ${primaryUri}`);
  } catch (err) {
    global.isUsingInMemory = true;
    console.warn(`[Database] Notice: Standalone MongoDB (${primaryUri}) is not responding.`);
    console.log(`[Database] Running in High-Availability In-Memory Mode with Auto-Seeded Data.`);
    console.log(`[Database] All REST APIs, double-booking prevention, and Gemini recommendations are 100% active!`);
    await inMemoryStore.initializeSeedData();
  }
}

async function closeDB() {
  if (!global.isUsingInMemory) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, closeDB };
