import * as templateService from '../services/template.service.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { validateCreateTemplate, validateUpdateTemplate } from '../utils/validators.js';
import { SUCCESS_MESSAGES } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * Template Controller
 */

export const createTemplate = async (req, res, next) => {
  try {
    const { error, value } = validateCreateTemplate(req.body);

    if (error) {
      return sendError(res, error.details[0].message, 400);
    }

    const template = await templateService.createTemplate(req.user.id, value);

    sendSuccess(res, template, SUCCESS_MESSAGES.TEMPLATE_CREATED, 201);
  } catch (error) {
    logger.error('Create template error:', error);
    next(error);
  }
};

export const getTemplates = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = {};

    if (req.query.status) filters.status = req.query.status;
    if (req.query.search) filters.search = req.query.search;

    const { templates, pagination } = await templateService.getTemplates(
      req.user.id,
      page,
      limit,
      filters
    );

    sendPaginated(res, templates, pagination, 'Success', 200);
  } catch (error) {
    logger.error('Get templates error:', error);
    next(error);
  }
};

export const getTemplateById = async (req, res, next) => {
  try {
    const template = await templateService.getTemplateById(req.params.id, req.user.id);

    sendSuccess(res, template, 'Success', 200);
  } catch (error) {
    logger.error('Get template error:', error);
    next(error);
  }
};

export const updateTemplate = async (req, res, next) => {
  try {
    const { error, value } = validateUpdateTemplate(req.body);

    if (error) {
      return sendError(res, error.details[0].message, 400);
    }

    const template = await templateService.updateTemplate(req.params.id, req.user.id, value);

    sendSuccess(res, template, SUCCESS_MESSAGES.TEMPLATE_UPDATED, 200);
  } catch (error) {
    logger.error('Update template error:', error);
    next(error);
  }
};

export const approveTemplate = async (req, res, next) => {
  try {
    const template = await templateService.approveTemplate(req.params.id, req.user.id);

    sendSuccess(res, template, 'Template approved', 200);
  } catch (error) {
    logger.error('Approve template error:', error);
    next(error);
  }
};

export const rejectTemplate = async (req, res, next) => {
  try {
    const template = await templateService.rejectTemplate(
      req.params.id,
      req.user.id,
      req.body.reason
    );

    sendSuccess(res, template, 'Template rejected', 200);
  } catch (error) {
    logger.error('Reject template error:', error);
    next(error);
  }
};

export const deleteTemplate = async (req, res, next) => {
  try {
    const result = await templateService.deleteTemplate(req.params.id, req.user.id);

    sendSuccess(res, result, 'Template deleted successfully', 200);
  } catch (error) {
    logger.error('Delete template error:', error);
    next(error);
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
