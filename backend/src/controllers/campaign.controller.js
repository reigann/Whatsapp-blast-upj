import * as campaignService from '../services/campaign.service.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { validateCreateCampaign } from '../utils/validators.js';
import { SUCCESS_MESSAGES } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * Campaign Controller
 */

export const createCampaign = async (req, res, next) => {
  try {
    const { error, value } = validateCreateCampaign(req.body);

    if (error) {
      return sendError(res, error.details[0].message, 400);
    }

    const campaign = await campaignService.createCampaign(req.user.id, value);

    sendSuccess(res, campaign, SUCCESS_MESSAGES.CAMPAIGN_CREATED, 201);
  } catch (error) {
    logger.error('Create campaign error:', error);
    next(error);
  }
};

export const getCampaigns = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = {};

    if (req.query.status) filters.status = req.query.status;
    if (req.query.search) filters.search = req.query.search;

    const { campaigns, pagination } = await campaignService.getCampaigns(
      req.user.id,
      page,
      limit,
      filters
    );

    sendPaginated(res, campaigns, pagination, 'Success', 200);
  } catch (error) {
    logger.error('Get campaigns error:', error);
    next(error);
  }
};

export const getCampaginById = async (req, res, next) => {
  try {
    const campaign = await campaignService.getCampaignById(req.params.id, req.user.id);

    sendSuccess(res, campaign, 'Success', 200);
  } catch (error) {
    logger.error('Get campaign error:', error);
    next(error);
  }
};

export const updateCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.updateCampaign(req.params.id, req.user.id, req.body);

    sendSuccess(res, campaign, SUCCESS_MESSAGES.CAMPAIGN_UPDATED, 200);
  } catch (error) {
    logger.error('Update campaign error:', error);
    next(error);
  }
};

export const startCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.startCampaign(req.params.id, req.user.id);

    sendSuccess(res, campaign, SUCCESS_MESSAGES.CAMPAIGN_STARTED, 200);
  } catch (error) {
    logger.error('Start campaign error:', error);
    next(error);
  }
};

export const pauseCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.pauseCampaign(req.params.id, req.user.id);

    sendSuccess(res, campaign, SUCCESS_MESSAGES.CAMPAIGN_PAUSED, 200);
  } catch (error) {
    logger.error('Pause campaign error:', error);
    next(error);
  }
};

export const resumeCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.resumeCampaign(req.params.id, req.user.id);

    sendSuccess(res, campaign, SUCCESS_MESSAGES.CAMPAIGN_RESUMED, 200);
  } catch (error) {
    logger.error('Resume campaign error:', error);
    next(error);
  }
};

export const deleteCampaign = async (req, res, next) => {
  try {
    const result = await campaignService.deleteCampaign(req.params.id, req.user.id);

    sendSuccess(res, result, 'Campaign deleted successfully', 200);
  } catch (error) {
    logger.error('Delete campaign error:', error);
    next(error);
  }
};

export default {
  createCampaign,
  getCampaigns,
  getCampaginById,
  updateCampaign,
  startCampaign,
  pauseCampaign,
  resumeCampaign,
  deleteCampaign,
};
