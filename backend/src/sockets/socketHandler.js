const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const socketHandler = (io) => {
  // Auth middleware for sockets
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) return next(); // allow anonymous connections

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(); // allow but without user context
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}${socket.userId ? ` (user: ${socket.userId})` : ''}`);

    // User joins their personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Admin joins admin room
    if (socket.userRole === 'admin') {
      socket.join('admin');
    }

    // Product page — join product room for stock updates
    socket.on('product:watch', (productId) => {
      socket.join(`product:${productId}`);
    });

    socket.on('product:unwatch', (productId) => {
      socket.leave(`product:${productId}`);
    });

    // Flash sale notifications
    socket.on('flashsale:subscribe', () => {
      socket.join('flashsale');
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = socketHandler;
