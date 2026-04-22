import * as messageService from '../services/message.service.js';
import { sendSuccess, sendPaginated } from '../utils/response.js';
import logger from '../utils/logger.js';

/**
 * Message Controller
 */

export const getMessageLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const campaignId = req.query.campaignId;

    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.contactId) filters.contactId = req.query.contactId;

    const { logs, pagination } = await messageService.getMessageLogs(campaignId, page, limit, filters);

    sendPaginated(res, logs, pagination, 'Success', 200);
  } catch (error) {
    logger.error('Get message logs error:', error);
    next(error);
  }
};

export const getCampaignMessageStats = async (req, res, next) => {
  try {
    const stats = await messageService.getCampaignMessageStats(req.params.campaignId);

    sendSuccess(res, stats, 'Success', 200);
  } catch (error) {
    logger.error('Get campaign message stats error:', error);
    next(error);
  }
};

export const getQueueStats = async (req, res, next) => {
  try {
    const stats = await messageService.getQueueStats();

    sendSuccess(res, stats, 'Success', 200);
  } catch (error) {
    logger.error('Get queue stats error:', error);
    next(error);
  }
};

export default {
  getMessageLogs,
  getCampaignMessageStats,
  getQueueStats,
};
