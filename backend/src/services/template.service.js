import prisma from '../config/database.js';
import logger from '../utils/logger.js';
import { ERROR_MESSAGES, TEMPLATE_STATUS } from '../constants/index.js';
import { extractTemplateVariables, getPaginationParams } from '../utils/helpers.js';

/**
 * Template Service
 */

export const createTemplate = async (userId, templateData) => {
  try {
    // Extract variables from template body
    const variables = extractTemplateVariables(templateData.body);

    const template = await prisma.template.create({
      data: {
        name: templateData.name,
        body: templateData.body,
        headerText: templateData.headerText,
        footerText: templateData.footerText,
        createdBy: userId,
        status: TEMPLATE_STATUS.PENDING,
      },
    });

    logger.info(`Template ${template.id} created with variables: ${variables.join(', ')}`);
    return {
      ...template,
      variables,
    };
  } catch (error) {
    logger.error('Create template error:', error);
    throw error;
  }
};

export const getTemplates = async (userId, page = 1, limit = 10, filters = {}) => {
  try {
    const { skip, limit: safeLimit } = getPaginationParams(page, limit);

    const where = {
      createdBy: userId,
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        name: { contains: filters.search, mode: 'insensitive' },
      }),
    };

    const [templates, total] = await Promise.all([
      prisma.template.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
      }),
      prisma.template.count({ where }),
    ]);

    const withVariables = templates.map((t) => ({
      ...t,
      variables: extractTemplateVariables(t.body),
    }));

    return {
      templates: withVariables,
      pagination: {
        page,
        limit: safeLimit,
        total,
        pages: Math.ceil(total / safeLimit),
      },
    };
  } catch (error) {
    logger.error('Get templates error:', error);
    throw error;
  }
};

export const getTemplateById = async (templateId, userId) => {
  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.statusCode = 404;
      throw error;
    }

    // Verify ownership
    if (template.createdBy !== userId) {
      const error = new Error(ERROR_MESSAGES.UNAUTHORIZED);
      error.statusCode = 403;
      throw error;
    }

    return {
      ...template,
      variables: extractTemplateVariables(template.body),
    };
  } catch (error) {
    logger.error('Get template error:', error);
    throw error;
  }
};

export const updateTemplate = async (templateId, userId, updateData) => {
  try {
    const template = await getTemplateById(templateId, userId);

    const updated = await prisma.template.update({
      where: { id: templateId },
      data: updateData,
    });

    return {
      ...updated,
      variables: extractTemplateVariables(updated.body),
    };
  } catch (error) {
    logger.error('Update template error:', error);
    throw error;
  }
};

export const approveTemplate = async (templateId, userId) => {
  try {
    const template = await getTemplateById(templateId, userId);

    const updated = await prisma.template.update({
      where: { id: templateId },
      data: {
        status: TEMPLATE_STATUS.APPROVED,
      },
    });

    logger.info(`Template ${templateId} approved`);
    return updated;
  } catch (error) {
    logger.error('Approve template error:', error);
    throw error;
  }
};

export const rejectTemplate = async (templateId, userId, reason = '') => {
  try {
    const template = await getTemplateById(templateId, userId);

    const updated = await prisma.template.update({
      where: { id: templateId },
      data: {
        status: TEMPLATE_STATUS.REJECTED,
        rejectionReason: reason,
      },
    });

    logger.info(`Template ${templateId} rejected`);
    return updated;
  } catch (error) {
    logger.error('Reject template error:', error);
    throw error;
  }
};

export const deleteTemplate = async (templateId, userId) => {
  try {
    const template = await getTemplateById(templateId, userId);

    // Check if template is used in any campaign
    const campaignCount = await prisma.campaign.count({
      where: { templateId },
    });

    if (campaignCount > 0) {
      const error = new Error('Template is used in campaigns');
      error.statusCode = 400;
      throw error;
    }

    await prisma.template.delete({
      where: { id: templateId },
    });

    logger.info(`Template ${templateId} deleted`);
    return { message: 'Template deleted successfully' };
  } catch (error) {
    logger.error('Delete template error:', error);
    throw error;
  }
};

export default {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  approveTemplate,
  rejectTemplate,
  deleteTemplate,
};
