import prisma from '../config/database.js';
import logger from '../utils/logger.js';

/**
 * Rate Limiter Service
 * Enforces 60 messages per minute limit using Redis
 */

let redisClient = null;

export const initializeRateLimiter = (client) => {
  redisClient = client;
  logger.info('Rate limiter initialized');
};

export const checkRateLimit = async (campaignId, limit = 60, windowSeconds = 60) => {
  if (!redisClient) {
    logger.warn('Redis client not initialized for rate limiter');
    return true; // Allow if Redis not available
  }

  try {
    const key = `ratelimit:${campaignId}`;
    const current = await new Promise((resolve, reject) => {
      redisClient.incr(key, (err, reply) => {
        if (err) reject(err);
        resolve(reply);
      });
    });

    if (current === 1) {
      // Set expiry on first increment
      await new Promise((resolve, reject) => {
        redisClient.expire(key, windowSeconds, (err) => {
          if (err) reject(err);
          resolve();
        });
      });
    }

    return current <= limit;
  } catch (error) {
    logger.error('Rate limit check error:', error);
    return true; // Allow if error occurs
  }
};

export const getRateLimitStatus = async (campaignId) => {
  if (!redisClient) {
    return { remaining: 60, reset: new Date(Date.now() + 60000) };
  }

  try {
    const key = `ratelimit:${campaignId}`;
    const used = await new Promise((resolve, reject) => {
      redisClient.get(key, (err, reply) => {
        if (err) reject(err);
        resolve(parseInt(reply) || 0);
      });
    });

    const ttl = await new Promise((resolve, reject) => {
      redisClient.ttl(key, (err, reply) => {
        if (err) reject(err);
        resolve(reply);
      });
    });

    return {
      used,
      remaining: Math.max(60 - used, 0),
      reset: new Date(Date.now() + ttl * 1000),
    };
  } catch (error) {
    logger.error('Get rate limit status error:', error);
    return { used: 0, remaining: 60, reset: new Date(Date.now() + 60000) };
  }
};

export const resetRateLimit = async (campaignId) => {
  if (!redisClient) {
    return;
  }

  try {
    const key = `ratelimit:${campaignId}`;
    await new Promise((resolve, reject) => {
      redisClient.del(key, (err) => {
        if (err) reject(err);
        resolve();
      });
    });

    logger.info(`Rate limit reset for campaign ${campaignId}`);
  } catch (error) {
    logger.error('Reset rate limit error:', error);
  }
};

export default {
  initializeRateLimiter,
  checkRateLimit,
  getRateLimitStatus,
  resetRateLimit,
};
