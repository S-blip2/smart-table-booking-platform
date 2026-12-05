/**
 * Socket.io event handling for real-time table availability,
 * booking requests, and status notifications.
 */

function setupSockets(io) {
  io.on('connection', (socket) => {
    // Join personal user room for direct status alerts
    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
      }
    });

    // Join owner room for incoming booking requests
    socket.on('join:owner', (ownerId) => {
      if (ownerId) {
        socket.join(`owner_${ownerId}`);
      }
    });

    // Join restaurant room for live table updates
    socket.on('join:restaurant', (restaurantId) => {
      if (restaurantId) {
        socket.join(`restaurant_${restaurantId}`);
      }
    });

    socket.on('leave:restaurant', (restaurantId) => {
      if (restaurantId) {
        socket.leave(`restaurant_${restaurantId}`);
      }
    });

    socket.on('disconnect', () => {});
  });
}

module.exports = setupSockets;
