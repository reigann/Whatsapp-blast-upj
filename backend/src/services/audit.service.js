import prisma from '../config/database.js';
import logger from '../utils/logger.js';

/**
 * Audit Log Service
 * Tracks all security-related events
 */

export const AUDIT_ACTIONS = {
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILED: 'LOGIN_FAILED',
  LOGIN_LOCKED: 'LOGIN_LOCKED',
  LOGOUT: 'LOGOUT',
  CAMPAIGN_CREATED: 'CAMPAIGN_CREATED',
  CAMPAIGN_STARTED: 'CAMPAIGN_STARTED',
  CAMPAIGN_DELETED: 'CAMPAIGN_DELETED',
  TEMPLATE_CREATED: 'TEMPLATE_CREATED',
  TEMPLATE_APPROVED: 'TEMPLATE_APPROVED',
  TEMPLATE_REJECTED: 'TEMPLATE_REJECTED',
  TEMPLATE_DELETED: 'TEMPLATE_DELETED',
  CONTACT_IMPORTED: 'CONTACT_IMPORTED',
  USER_CREATED: 'USER_CREATED',
  USER_DELETED: 'USER_DELETED',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  DATA_EXPORTED: 'DATA_EXPORTED',
};

/**
 * Log a security audit event
 */
export const logAuditEvent = async (
  action,
  userId = null,
  resourceType = null,
  resourceId = null,
  details = null,
  ipAddress = null,
  userAgent = null
) => {
  try {
    const auditLog = await prisma.auditLog.create({
      data: {
        action,
        userId,
        resourceType,
        resourceId,
        details: details ? JSON.stringify(details) : null,
        ipAddress,
        userAgent,
        timestamp: new Date(),
      },
    });

    logger.info(`Audit: ${action}`, {
      userId,
      resourceType,
      resourceId,
      ipAddress,
    });

    return auditLog;
  } catch (error) {
    logger.error('Log audit event error:', error);
    // Don't throw - auditing failure should not break app
  }
};

/**
 * Get audit logs for a user
 */
export const getUserAuditLogs = async (userId, limit = 100, offset = 0) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      skip: offset,
      take: limit,
    });

    return logs.map((log) => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null,
    }));
  } catch (error) {
    logger.error('Get user audit logs error:', error);
    throw error;
  }
};

/**
 * Get all audit logs (admin only)
 */
export const getAllAuditLogs = async (action = null, limit = 100, offset = 0) => {
  try {
    const where = action ? { action } : {};

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      skip: offset,
      take: limit,
    });

    return logs.map((log) => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null,
    }));
  } catch (error) {
    logger.error('Get all audit logs error:', error);
    throw error;
  }
};

/**
 * Get audit logs by date range
 */
export const getAuditLogsByDateRange = async (startDate, endDate, limit = 100) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: {
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });

    return logs.map((log) => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null,
    }));
  } catch (error) {
    logger.error('Get audit logs by date range error:', error);
    throw error;
  }
};

/**
 * Get suspicious activities
 */
export const getSuspiciousActivities = async (limit = 50) => {
  try {
    const suspiciousActions = [
      AUDIT_ACTIONS.LOGIN_FAILED,
      AUDIT_ACTIONS.LOGIN_LOCKED,
      AUDIT_ACTIONS.PERMISSION_DENIED,
    ];

    const logs = await prisma.auditLog.findMany({
      where: {
        action: { in: suspiciousActions },
        timestamp: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });

    return logs.map((log) => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null,
    }));
  } catch (error) {
    logger.error('Get suspicious activities error:', error);
    throw error;
  }
};

/**
 * Clean up old audit logs (older than N days)
 */
export const cleanupOldAuditLogs = async (daysToKeep = 90) => {
  try {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);

    const result = await prisma.auditLog.deleteMany({
      where: {
        timestamp: { lt: cutoffDate },
      },
    });

    logger.info(`Cleaned up ${result.count} old audit logs`);
    return result;
  } catch (error) {
    logger.error('Cleanup old audit logs error:', error);
    throw error;
  }
};

export default {
  logAuditEvent,
  getUserAuditLogs,
  getAllAuditLogs,
  getAuditLogsByDateRange,
  getSuspiciousActivities,
  cleanupOldAuditLogs,
  AUDIT_ACTIONS,
};
