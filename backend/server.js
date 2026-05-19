require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { connectRedis } = require('./src/config/redis');
const socketHandler = require('./src/sockets/socketHandler');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  },
  pingTimeout: 60000,
});

socketHandler(io);

// Make io accessible in routes via req.io
app.set('io', io);
app.use((req, res, next) => {
  req.io = io;
  next();
});

const startServer = async () => {
  await connectDB();
  connectRedis();

  server.listen(PORT, () => {
    logger.info(`🚀 SNKR API running on port ${PORT} [${process.env.NODE_ENV}]`);
    logger.info(`📚 API Docs: http://localhost:${PORT}/api/docs`);
  });
};

process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

startServer();
