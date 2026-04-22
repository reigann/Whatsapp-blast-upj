import * as contactService from '../services/contact.service.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { validateCreateContactGroup, validateBulkCreateContacts } from '../utils/validators.js';
import { SUCCESS_MESSAGES } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * Contact Controller
 */

export const createContactGroup = async (req, res, next) => {
  try {
    const { error, value } = validateCreateContactGroup(req.body);

    if (error) {
      return sendError(res, error.details[0].message, 400);
    }

    const group = await contactService.createContactGroup(req.user.id, value);

    sendSuccess(res, group, 'Contact group created', 201);
  } catch (error) {
    logger.error('Create contact group error:', error);
    next(error);
  }
};

export const getContactGroups = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { groups, pagination } = await contactService.getContactGroups(page, limit);

    sendPaginated(res, groups, pagination, 'Success', 200);
  } catch (error) {
    logger.error('Get contact groups error:', error);
    next(error);
  }
};

export const getContactGroupById = async (req, res, next) => {
  try {
    const group = await contactService.getContactGroupById(req.params.id);

    sendSuccess(res, group, 'Success', 200);
  } catch (error) {
    logger.error('Get contact group error:', error);
    next(error);
  }
};

export const importContacts = async (req, res, next) => {
  try {
    const { error, value } = validateBulkCreateContacts(req.body);

    if (error) {
      return sendError(res, error.details[0].message, 400);
    }

    const result = await contactService.importContacts(value.groupId, value.contacts);

    sendSuccess(res, result, SUCCESS_MESSAGES.CONTACTS_IMPORTED, 200);
  } catch (error) {
    logger.error('Import contacts error:', error);
    next(error);
  }
};

export const addContactsToCampaign = async (req, res, next) => {
  try {
    const { campaignId, contactGroupId } = req.body;

    if (!campaignId || !contactGroupId) {
      return sendError(res, 'Missing required fields', 400);
    }

    const result = await contactService.addContactsToCampaign(campaignId, contactGroupId);

    sendSuccess(res, result, 'Contacts added to campaign', 200);
  } catch (error) {
    logger.error('Add contacts to campaign error:', error);
    next(error);
  }
};

export const getContacts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const groupId = req.query.groupId;

    const { contacts, pagination } = await contactService.getContacts(groupId, page, limit);

    sendPaginated(res, contacts, pagination, 'Success', 200);
  } catch (error) {
    logger.error('Get contacts error:', error);
    next(error);
  }
};

export const deleteContactGroup = async (req, res, next) => {
  try {
    const result = await contactService.deleteContactGroup(req.params.id);

    sendSuccess(res, result, 'Contact group deleted', 200);
  } catch (error) {
    logger.error('Delete contact group error:', error);
    next(error);
  }
};

export default {
  createContactGroup,
  getContactGroups,
  getContactGroupById,
  importContacts,
  addContactsToCampaign,
  getContacts,
  deleteContactGroup,
};
