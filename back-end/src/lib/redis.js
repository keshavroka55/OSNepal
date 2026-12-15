import Redis from 'ioredis';
import { logger } from '../config/logger.js';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

// Enable TLS only for Redis Cloud (rediss://) — not for local dev (redis://)
const isTLS = redisUrl.startsWith('rediss://');

const redisOptions = {
  retryStrategy(times) {
    const delay = Math.min(times * 200, 10000);
    return delay;
  },
  enableOfflineQueue: false,
  connectTimeout: 2000,
  // TLS required for Redis Cloud (rediss://), skipped for local redis://
  ...(isTLS && {
    tls: {
      rejectUnauthorized: false, // Redis Cloud uses self-signed-style certs
    },
  }),
};

const redis = new Redis(redisUrl, redisOptions);

redis.on('error', (err) => {
  logger.error({ errName: err?.name, errCode: err?.code, event: "redis_error" }, "Redis error");
});

redis.on('connect', () => {
  logger.info({ event: "redis_connected" }, "Redis connected");
});

redis.on('ready', () => {
  logger.info({ event: "redis_ready" }, "Redis ready");
});

export default redis;