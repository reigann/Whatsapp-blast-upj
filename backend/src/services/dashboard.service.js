import prisma from '../config/database.js';
import logger from '../utils/logger.js';

/**
 * Dashboard Service - Analytics & Statistics
 */

export const getDashboardStats = async (userId) => {
  try {
    // Get user's campaigns
    const totalCampaigns = await prisma.campaign.count({
      where: { createdBy: userId },
    });

    const activeCampaigns = await prisma.campaign.count({
      where: {
        createdBy: userId,
        status: 'running',
      },
    });

    // Get total contacts
    const totalContacts = await prisma.contact.count();

    // Get message statistics
    const messageStats = await prisma.messageLog.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    });

    let stats = {
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
    };

    messageStats.forEach((stat) => {
      if (stat.status in stats) {
        stats[stat.status] = stat._count.id;
      }
    });

    // Calculate delivery rate
    const totalMessages = Object.values(stats).reduce((a, b) => a + b, 0);
    const deliveryRate = totalMessages > 0 ? ((stats.delivered + stats.read) / totalMessages) * 100 : 0;

    // Get pending messages
    const pendingMessages = await prisma.messageLog.count({
      where: { status: 'pending' },
    });

    return {
      campaigns: {
        total: totalCampaigns,
        active: activeCampaigns,
      },
      contacts: {
        total: totalContacts,
      },
      messages: {
        ...stats,
        total: totalMessages,
        pending: pendingMessages,
      },
      metrics: {
        deliveryRate: parseFloat(deliveryRate.toFixed(2)),
      },
    };
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    throw error;
  }
};

export const getCampaignMetrics = async (campaignId) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        _count: {
          select: { messageLogs: true },
        },
      },
    });

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    // Get message breakdown
    const messageStats = await prisma.messageLog.groupBy({
      by: ['status'],
      where: { campaignId },
      _count: {
        id: true,
      },
    });

    let stats = {
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
      pending: 0,
    };

    messageStats.forEach((stat) => {
      if (stat.status in stats) {
        stats[stat.status] = stat._count.id;
      }
    });

    // Calculate rates
    const total = campaign._count.messageLogs;
    const deliveryRate = total > 0 ? ((stats.delivered / total) * 100).toFixed(2) : 0;
    const readRate = total > 0 ? ((stats.read / total) * 100).toFixed(2) : 0;
    const failureRate = total > 0 ? ((stats.failed / total) * 100).toFixed(2) : 0;

    return {
      campaign: {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        startTime: campaign.startTime,
        endTime: campaign.endTime,
      },
      messages: stats,
      rates: {
        delivery: parseFloat(deliveryRate),
        read: parseFloat(readRate),
        failure: parseFloat(failureRate),
      },
      total,
    };
  } catch (error) {
    logger.error('Get campaign metrics error:', error);
    throw error;
  }
};

export const getMessageTrendsByDay = async (campaignId, days = 7) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get trends for sent messages
    const trends = await prisma.messageLog.findMany({
      where: {
        campaignId,
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
        status: true,
      },
    });

    // Group by date
    const grouped = {};

    trends.forEach((log) => {
      const date = new Date(log.createdAt).toISOString().split('T')[0];

      if (!grouped[date]) {
        grouped[date] = {
          date,
          sent: 0,
          delivered: 0,
          read: 0,
          failed: 0,
        };
      }

      if (log.status in grouped[date]) {
        grouped[date][log.status]++;
      }
    });

    return Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));
  } catch (error) {
    logger.error('Get message trends error:', error);
    throw error;
  }
};

export default {
  getDashboardStats,
  getCampaignMetrics,
  getMessageTrendsByDay,
};
