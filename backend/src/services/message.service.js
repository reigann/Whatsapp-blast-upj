import prisma from '../config/database.js';
import messageQueue from '../config/queue.js';
import logger from '../utils/logger.js';
import { ERROR_MESSAGES, MESSAGE_STATUS } from '../constants/index.js';
import { getPaginationParams } from '../utils/helpers.js';

/**
 * Message Log Service
 */

export const createMessageLog = async (campaignId, contactId, message) => {
  try {
    const log = await prisma.messageLog.create({
      data: {
        campaignId,
        contactId,
        message,
        status: MESSAGE_STATUS.PENDING,
      },
    });

    return log;
  } catch (error) {
    logger.error('Create message log error:', error);
    throw error;
  }
};

export const updateMessageStatus = async (messageLogId, status, metaMessageId = null, errorMessage = null) => {
  try {
    const updateData = {
      status,
      metaMessageId: metaMessageId || undefined,
      errorMessage: errorMessage || undefined,
    };

    // Add timestamp based on status
    if (status === MESSAGE_STATUS.SENT) {
      updateData.sentAt = new Date();
    } else if (status === MESSAGE_STATUS.DELIVERED) {
      updateData.deliveredAt = new Date();
    } else if (status === MESSAGE_STATUS.READ) {
      updateData.readAt = new Date();
    } else if (status === MESSAGE_STATUS.FAILED) {
      updateData.failedAt = new Date();
    }

    const updated = await prisma.messageLog.update({
      where: { id: messageLogId },
      data: updateData,
    });

    return updated;
  } catch (error) {
    logger.error('Update message status error:', error);
    throw error;
  }
};

export const getMessageLogs = async (campaignId = null, page = 1, limit = 10, filters = {}) => {
  try {
    const { skip, limit: safeLimit } = getPaginationParams(page, limit);

    const where = {
      ...(campaignId && { campaignId }),
      ...(filters.status && { status: filters.status }),
      ...(filters.contactId && { contactId: filters.contactId }),
    };

    const [logs, total] = await Promise.all([
      prisma.messageLog.findMany({
        where,
        include: {
          campaign: true,
          contact: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
      }),
      prisma.messageLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit: safeLimit,
        total,
        pages: Math.ceil(total / safeLimit),
      },
    };
  } catch (error) {
    logger.error('Get message logs error:', error);
    throw error;
  }
};

export const getCampaignMessageStats = async (campaignId) => {
  try {
    const stats = await prisma.messageLog.groupBy({
      by: ['status'],
      where: { campaignId },
      _count: {
        id: true,
      },
    });

    const result = {
      pending: 0,
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
    };

    stats.forEach((stat) => {
      result[stat.status] = stat._count.id;
    });

    return result;
  } catch (error) {
    logger.error('Get campaign message stats error:', error);
    throw error;
  }
};

/**
 * Queue message for sending
 */
export const queueMessage = async (messageLogId, campaignId, phoneId, accessToken, recipientNumber, message) => {
  try {
    const job = await messageQueue.add(
      {
        messageLogId,
        campaignId,
        phoneId,
        accessToken,
        recipientNumber,
        message,
      },
      {
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: true,
      }
    );

    logger.info(`Message queued: Job ${job.id} for contact ${recipientNumber}`);
    return job;
  } catch (error) {
    logger.error('Queue message error:', error);
    throw error;
  }
};

export const getQueueStats = async () => {
  try {
    const jobCounts = await messageQueue.getJobCounts();
    return jobCounts;
  } catch (error) {
    logger.error('Get queue stats error:', error);
    throw error;
  }
};

export default {
  createMessageLog,
  updateMessageStatus,
  getMessageLogs,
  getCampaignMessageStats,
  queueMessage,
  getQueueStats,
};
