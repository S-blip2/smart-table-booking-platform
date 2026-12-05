const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { connectDB, closeDB } = require('../src/config/db');
const dbService = require('../src/utils/dbService');

/**
 * Concurrency Test:
 * Simulates two customers attempting to book the SAME table for an overlapping time slot
 * concurrently at the exact same instant (asynchronous race condition).
 */
async function runConcurrencyTest() {
  console.log('\n======================================================');
  console.log(' RUNNING DOUBLE-BOOKING CONCURRENCY VERIFICATION TEST ');
  console.log('======================================================\n');

  try {
    await connectDB();

    const customer1 = await dbService.findUserByEmail('customer@example.com');
    const customer2 = await dbService.findUserByEmail('john@example.com');

    const restaurants = await dbService.getAllRestaurants();
    if (restaurants.length === 0) {
      throw new Error('No restaurants found for testing');
    }
    const restaurant = restaurants[0];
    const tables = await dbService.getTablesByRestaurant(restaurant._id);
    if (tables.length === 0) {
      throw new Error('No tables found for testing');
    }
    const table = tables[0];

    const testDate = '2026-12-25';
    const startTime1 = '19:00';
    const endTime1 = '20:30';

    // Overlapping slot
    const startTime2 = '19:30';
    const endTime2 = '21:00';

    console.log(`[Test Setup] Target Restaurant: "${restaurant.name}"`);
    console.log(`[Test Setup] Target Table: "${table.tableNumber}" (ID: ${table._id})`);
    console.log(`[Test Setup] Date: ${testDate}`);
    console.log(`[Test Setup] Customer 1 Request: ${startTime1} - ${endTime1}`);
    console.log(`[Test Setup] Customer 2 Request: ${startTime2} - ${endTime2} (OVERLAPPING SLOTS)`);
    console.log('\n[Execution] Launching concurrent booking operations via Promise.all()...\n');

    async function attemptBooking(customer, startTime, endTime, reqName) {
      try {
        // Step 1: Pre-check availability
        const { isAvailable, conflictingBooking } = await dbService.checkTableAvailability(
          table._id,
          testDate,
          startTime,
          endTime
        );

        if (!isAvailable) {
          return {
            name: reqName,
            status: 409,
            message: 'Conflict: Table already booked for overlapping window',
            conflict: conflictingBooking
          };
        }

        // Step 2: Create initial booking
        const booking = await dbService.createBooking({
          customerId: customer._id,
          restaurantId: restaurant._id,
          tableId: table._id,
          partySize: 2,
          bookingDate: testDate,
          startTime,
          endTime,
          status: 'pending'
        });

        // Step 3: Acquire atomic discrete slot locks
        try {
          await dbService.acquireSlots(table._id, testDate, startTime, endTime, booking._id);
          return {
            name: reqName,
            status: 201,
            bookingId: booking._id,
            message: 'Successfully reserved with atomic lock'
          };
        } catch (lockErr) {
          return {
            name: reqName,
            status: 409,
            message: lockErr.message,
            isConflict: true
          };
        }
      } catch (err) {
        return {
          name: reqName,
          status: err.statusCode || 500,
          error: err.message
        };
      }
    }

    // Fire both requests concurrently
    const [result1, result2] = await Promise.all([
      attemptBooking(customer1, startTime1, endTime1, 'Customer 1 (19:00 - 20:30)'),
      attemptBooking(customer2, startTime2, endTime2, 'Customer 2 (19:30 - 21:00)')
    ]);

    console.log('--- Result 1 ---');
    console.log(JSON.stringify(result1, null, 2));
    console.log('--- Result 2 ---');
    console.log(JSON.stringify(result2, null, 2));

    const statuses = [result1.status, result2.status];
    const has201 = statuses.includes(201);
    const has409 = statuses.includes(409);

    console.log('\n======================================================');
    console.log(' VERIFICATION REPORT:');
    console.log('======================================================');

    if (has201 && has409) {
      console.log(' SUCCESS: Concurrency Double-Booking Protection PASSED!');
      console.log('  -> Exactly ONE request succeeded (HTTP 201 Created).');
      console.log('  -> The overlapping request was REJECTED with (HTTP 409 Conflict).');
      console.log('  -> Zero double-bookings occurred.');
    } else {
      console.error(' FAILURE: Double-booking prevention check failed. Statuses:', statuses);
      process.exit(1);
    }

    await closeDB();
    console.log('======================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('[Test Fatal Error]', err);
    process.exit(1);
  }
}

runConcurrencyTest();
