const Redis = require('ioredis');
const logger = require('../utils/logger');

let redis;

const connectRedis = () => {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    password: process.env.REDIS_PASSWORD || undefined,
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
  });

  redis.on('connect', () => logger.info('Redis connected'));
  redis.on('error', (err) => logger.error(`Redis error: ${err.message}`));
  redis.on('reconnecting', () => logger.warn('Redis reconnecting...'));

  return redis;
};

const getRedis = () => {
  if (!redis) connectRedis();
  return redis;
};

const cache = {
  get: async (key) => {
    try {
      const data = await getRedis().get(key);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  },
  set: async (key, value, ttlSeconds = 300) => {
    try {
      await getRedis().setex(key, ttlSeconds, JSON.stringify(value));
    } catch (err) {
      logger.warn(`Redis set failed: ${err.message}`);
    }
  },
  del: async (key) => {
    try {
      await getRedis().del(key);
    } catch (err) {
      logger.warn(`Redis del failed: ${err.message}`);
    }
  },
  delPattern: async (pattern) => {
    try {
      const keys = await getRedis().keys(pattern);
      if (keys.length) await getRedis().del(...keys);
    } catch (err) {
      logger.warn(`Redis delPattern failed: ${err.message}`);
    }
  },
};

module.exports = { connectRedis, getRedis, cache };
