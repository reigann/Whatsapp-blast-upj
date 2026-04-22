import messageQueue from '../config/queue.js';
import logger from '../utils/logger.js';
import { sendMessage } from '../services/whatsapp.service.js';
import { updateMessageStatus } from '../services/message.service.js';
import { checkRateLimit } from '../services/rate-limiter.service.js';
import { MESSAGE_STATUS } from '../constants/index.js';

/**
 * Message Queue Processor
 * Handles sending messages with rate limiting
 */

export const processMessageQueue = () => {
  messageQueue.process(async (job) => {
    const { messageLogId, campaignId, phoneId, accessToken, recipientNumber, message } = job.data;

    logger.info(`Processing job ${job.id}: Message to ${recipientNumber}`);

    try {
      // Check rate limit
      const allowed = await checkRateLimit(campaignId, 60, 60);

      if (!allowed) {
        logger.warn(`Rate limit exceeded for campaign ${campaignId}`);

        // Retry later
        throw new Error('Rate limit exceeded');
      }

      // Send message via WhatsApp API
      const result = await sendMessage(phoneId, accessToken, recipientNumber, message);

      if (result.success) {
        // Update message status to sent
        await updateMessageStatus(messageLogId, MESSAGE_STATUS.SENT, result.messageId);

        logger.info(`Message sent successfully: ${result.messageId}`);
      } else {
        // Update message status to failed
        await updateMessageStatus(messageLogId, MESSAGE_STATUS.FAILED, null, result.error);

        logger.error(`Message failed: ${result.error}`);

        // Don't retry certain errors
        if (result.error?.includes('Invalid')) {
          throw new Error(result.error);
        }

        // Retry other errors
        throw new Error(`Send failed: ${result.error}`);
      }

      return {
        success: result.success,
        messageId: result.messageId,
      };
    } catch (error) {
      logger.error(`Job ${job.id} error:`, error.message);

      // Update message status to failed on max retries
      if (job.attemptsMade >= job.opts.attempts) {
        await updateMessageStatus(messageLogId, MESSAGE_STATUS.FAILED, null, error.message);
      }

      throw error;
    }
  });

  messageQueue.on('completed', (job) => {
    logger.info(`Job ${job.id} completed`);
  });

  messageQueue.on('failed', (job, err) => {
    logger.error(`Job ${job.id} failed: ${err.message}`);
  });

  logger.info('Message queue processor started');
};

/**
 * Cleanup queue on shutdown
 */
export const cleanupQueue = async () => {
  try {
    await messageQueue.close();
    logger.info('Message queue closed');
  } catch (error) {
    logger.error('Error closing message queue:', error);
  }
};

// Start processing
processMessageQueue();

export default {
  processMessageQueue,
  cleanupQueue,
};
