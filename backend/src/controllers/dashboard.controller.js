import * as dashboardService from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/response.js';
import logger from '../utils/logger.js';

/**
 * Dashboard Controller
 */

export const getStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getDashboardStats(req.user.id);

    sendSuccess(res, stats, 'Success', 200);
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    next(error);
  }
};

export const getCampaignMetrics = async (req, res, next) => {
  try {
    const metrics = await dashboardService.getCampaignMetrics(req.params.campaignId);

    sendSuccess(res, metrics, 'Success', 200);
  } catch (error) {
    logger.error('Get campaign metrics error:', error);
    next(error);
  }
};

export const getMessageTrends = async (req, res, next) => {
  try {
    const campaignId = req.params.campaignId;
    const days = parseInt(req.query.days) || 7;

    const trends = await dashboardService.getMessageTrendsByDay(campaignId, days);

    sendSuccess(res, trends, 'Success', 200);
  } catch (error) {
    logger.error('Get message trends error:', error);
    next(error);
  }
};

export default {
  getStats,
  getCampaignMetrics,
  getMessageTrends,
};
