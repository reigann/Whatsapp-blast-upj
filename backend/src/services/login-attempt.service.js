import prisma from '../config/database.js';
import logger from '../utils/logger.js';

/**
 * Login Attempt Service
 * Tracks failed login attempts and locks accounts after threshold
 */

const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;

/**
 * Record a failed login attempt
 */
export const recordFailedLogin = async (username, ipAddress) => {
  try {
    // Find or create login attempt record
    const existing = await prisma.loginAttempt.findFirst({
      where: {
        username,
        createdAt: {
          gte: new Date(Date.now() - LOCKOUT_MINUTES * 60 * 1000),
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existing) {
      // Update existing record
      const updated = await prisma.loginAttempt.update({
        where: { id: existing.id },
        data: {
          attempts: existing.attempts + 1,
          lastAttemptAt: new Date(),
          lastIpAddress: ipAddress,
        },
      });
      return updated;
    } else {
      // Create new record
      const created = await prisma.loginAttempt.create({
        data: {
          username,
          attempts: 1,
          lastIpAddress: ipAddress,
          lastAttemptAt: new Date(),
        },
      });
      return created;
    }
  } catch (error) {
    logger.error('Record failed login error:', error);
    throw error;
  }
};

/**
 * Check if account is locked due to failed attempts
 */
export const isAccountLocked = async (username) => {
  try {
    const record = await prisma.loginAttempt.findFirst({
      where: {
        username,
        createdAt: {
          gte: new Date(Date.now() - LOCKOUT_MINUTES * 60 * 1000),
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      return {
        locked: false,
        attempts: 0,
        remaining: MAX_ATTEMPTS,
        lockedUntil: null,
      };
    }

    const locked = record.attempts >= MAX_ATTEMPTS;
    const remaining = Math.max(0, MAX_ATTEMPTS - record.attempts);
    const lockedUntil = locked ? new Date(record.createdAt.getTime() + LOCKOUT_MINUTES * 60 * 1000) : null;

    return {
      locked,
      attempts: record.attempts,
      remaining,
      lockedUntil,
    };
  } catch (error) {
    logger.error('Check account locked error:', error);
    throw error;
  }
};

/**
 * Clear failed login attempts after successful login
 */
export const clearFailedLogins = async (username) => {
  try {
    await prisma.loginAttempt.deleteMany({
      where: { username },
    });
    logger.info(`Failed login attempts cleared for ${username}`);
  } catch (error) {
    logger.error('Clear failed logins error:', error);
    throw error;
  }
};

/**
 * Get login attempt history
 */
export const getLoginAttemptHistory = async (username, days = 7) => {
  try {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const history = await prisma.loginAttempt.findMany({
      where: {
        username,
        createdAt: { gte: since },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return history;
  } catch (error) {
    logger.error('Get login attempt history error:', error);
    throw error;
  }
};

export default {
  recordFailedLogin,
  isAccountLocked,
  clearFailedLogins,
  getLoginAttemptHistory,
  MAX_ATTEMPTS,
  LOCKOUT_MINUTES,
};
