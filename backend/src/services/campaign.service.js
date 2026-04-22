import prisma from '../config/database.js';
import logger from '../utils/logger.js';
import { ERROR_MESSAGES, CAMPAIGN_STATUS } from '../constants/index.js';
import { getPaginationParams } from '../utils/helpers.js';

/**
 * Campaign Service
 */

export const createCampaign = async (userId, campaignData) => {
  try {
    const campaign = await prisma.campaign.create({
      data: {
        name: campaignData.name,
        description: campaignData.description,
        templateId: campaignData.templateId,
        createdBy: userId,
        templateVars: campaignData.templateVars || {},
        status: CAMPAIGN_STATUS.DRAFT,
      },
      include: {
        template: true,
      },
    });

    return campaign;
  } catch (error) {
    logger.error('Create campaign error:', error);
    throw error;
  }
};

export const getCampaigns = async (userId, page = 1, limit = 10, filters = {}) => {
  try {
    const { skip, limit: safeLimit } = getPaginationParams(page, limit);

    const where = {
      createdBy: userId,
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        name: { contains: filters.search, mode: 'insensitive' },
      }),
    };

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        include: {
          template: true,
          _count: {
            select: { contacts: true, messageLogs: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
      }),
      prisma.campaign.count({ where }),
    ]);

    return {
      campaigns,
      pagination: {
        page,
        limit: safeLimit,
        total,
        pages: Math.ceil(total / safeLimit),
      },
    };
  } catch (error) {
    logger.error('Get campaigns error:', error);
    throw error;
  }
};

export const getCampaignById = async (campaignId, userId) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        template: true,
        contactGroups: true,
        _count: {
          select: {
            contacts: true,
            messageLogs: true,
          },
        },
      },
    });

    if (!campaign) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.statusCode = 404;
      throw error;
    }

    // Verify ownership
    if (campaign.createdBy !== userId) {
      const error = new Error(ERROR_MESSAGES.UNAUTHORIZED);
      error.statusCode = 403;
      throw error;
    }

    return campaign;
  } catch (error) {
    logger.error('Get campaign error:', error);
    throw error;
  }
};

export const updateCampaign = async (campaignId, userId, updateData) => {
  try {
    const campaign = await getCampaignById(campaignId, userId);

    const updated = await prisma.campaign.update({
      where: { id: campaignId },
      data: updateData,
      include: {
        template: true,
      },
    });

    return updated;
  } catch (error) {
    logger.error('Update campaign error:', error);
    throw error;
  }
};

export const startCampaign = async (campaignId, userId) => {
  try {
    const campaign = await getCampaignById(campaignId, userId);

    // Check if campaign has contacts
    const contactCount = await prisma.campaignContact.count({
      where: { campaignId },
    });

    if (contactCount === 0) {
      const error = new Error('Campaign has no contacts');
      error.statusCode = 400;
      throw error;
    }

    const updated = await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: CAMPAIGN_STATUS.RUNNING,
        startTime: new Date(),
      },
    });

    logger.info(`Campaign ${campaignId} started`);
    return updated;
  } catch (error) {
    logger.error('Start campaign error:', error);
    throw error;
  }
};

export const pauseCampaign = async (campaignId, userId) => {
  try {
    const campaign = await getCampaignById(campaignId, userId);

    const updated = await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: CAMPAIGN_STATUS.PAUSED,
      },
    });

    logger.info(`Campaign ${campaignId} paused`);
    return updated;
  } catch (error) {
    logger.error('Pause campaign error:', error);
    throw error;
  }
};

export const resumeCampaign = async (campaignId, userId) => {
  try {
    const campaign = await getCampaignById(campaignId, userId);

    const updated = await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: CAMPAIGN_STATUS.RUNNING,
      },
    });

    logger.info(`Campaign ${campaignId} resumed`);
    return updated;
  } catch (error) {
    logger.error('Resume campaign error:', error);
    throw error;
  }
};

export const deleteCampaign = async (campaignId, userId) => {
  try {
    const campaign = await getCampaignById(campaignId, userId);

    await prisma.campaign.delete({
      where: { id: campaignId },
    });

    logger.info(`Campaign ${campaignId} deleted`);
    return { message: 'Campaign deleted successfully' };
  } catch (error) {
    logger.error('Delete campaign error:', error);
    throw error;
  }
};

export default {
  createCampaign,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  startCampaign,
  pauseCampaign,
  resumeCampaign,
  deleteCampaign,
};
