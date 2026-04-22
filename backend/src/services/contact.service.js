import prisma from '../config/database.js';
import logger from '../utils/logger.js';
import { ERROR_MESSAGES } from '../constants/index.js';
import { formatPhoneNumber, isValidPhoneNumber, getPaginationParams } from '../utils/helpers.js';

/**
 * Contact Service
 */

export const createContactGroup = async (userId, groupData) => {
  try {
    const group = await prisma.contactGroup.create({
      data: {
        name: groupData.name,
        campaignId: groupData.campaignId || null,
      },
    });

    return group;
  } catch (error) {
    logger.error('Create contact group error:', error);
    throw error;
  }
};

export const getContactGroups = async (page = 1, limit = 10) => {
  try {
    const { skip, limit: safeLimit } = getPaginationParams(page, limit);

    const [groups, total] = await Promise.all([
      prisma.contactGroup.findMany({
        include: {
          _count: {
            select: { contacts: true },
          },
        },
        orderBy: { importedAt: 'desc' },
        skip,
        take: safeLimit,
      }),
      prisma.contactGroup.count(),
    ]);

    return {
      groups,
      pagination: {
        page,
        limit: safeLimit,
        total,
        pages: Math.ceil(total / safeLimit),
      },
    };
  } catch (error) {
    logger.error('Get contact groups error:', error);
    throw error;
  }
};

export const getContactGroupById = async (groupId) => {
  try {
    const group = await prisma.contactGroup.findUnique({
      where: { id: groupId },
      include: {
        contacts: true,
        _count: {
          select: { contacts: true },
        },
      },
    });

    if (!group) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.statusCode = 404;
      throw error;
    }

    return group;
  } catch (error) {
    logger.error('Get contact group error:', error);
    throw error;
  }
};

export const importContacts = async (groupId, contacts) => {
  try {
    const group = await getContactGroupById(groupId);

    // Validate and format contacts
    const validContacts = [];
    const invalidPhones = [];

    for (const contact of contacts) {
      const formattedPhone = formatPhoneNumber(contact.phoneNumber);

      if (!isValidPhoneNumber(formattedPhone)) {
        invalidPhones.push(contact.phoneNumber);
        continue;
      }

      validContacts.push({
        phoneNumber: formattedPhone,
        name: contact.name,
        email: contact.email || null,
        program: contact.program || null,
        groupId,
      });
    }

    // Bulk create contacts (skip duplicates)
    const created = await prisma.contact.createMany({
      data: validContacts,
      skipDuplicates: true,
    });

    // Update group total count
    const totalCount = await prisma.contact.count({
      where: { groupId },
    });

    await prisma.contactGroup.update({
      where: { id: groupId },
      data: { totalCount },
    });

    logger.info(`Imported ${created.count} contacts to group ${groupId}`);

    return {
      imported: created.count,
      invalid: invalidPhones,
      total: totalCount,
    };
  } catch (error) {
    logger.error('Import contacts error:', error);
    throw error;
  }
};

export const addContactsToCampaign = async (campaignId, contactGroupId) => {
  try {
    // Get all contacts in group
    const contacts = await prisma.contact.findMany({
      where: { groupId: contactGroupId },
      select: { id: true },
    });

    if (contacts.length === 0) {
      const error = new Error('Contact group has no contacts');
      error.statusCode = 400;
      throw error;
    }

    // Create campaign contacts
    const campaignContacts = contacts.map((c) => ({
      campaignId,
      contactId: c.id,
    }));

    const created = await prisma.campaignContact.createMany({
      data: campaignContacts,
      skipDuplicates: true,
    });

    // Update campaign total
    const totalCount = await prisma.campaignContact.count({
      where: { campaignId },
    });

    await prisma.campaign.update({
      where: { id: campaignId },
      data: { totalContacts: totalCount },
    });

    logger.info(`Added ${created.count} contacts to campaign ${campaignId}`);

    return {
      added: created.count,
      total: totalCount,
    };
  } catch (error) {
    logger.error('Add contacts to campaign error:', error);
    throw error;
  }
};

export const getContacts = async (groupId = null, page = 1, limit = 10) => {
  try {
    const { skip, limit: safeLimit } = getPaginationParams(page, limit);

    const where = groupId ? { groupId } : {};

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        include: {
          group: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
      }),
      prisma.contact.count({ where }),
    ]);

    return {
      contacts,
      pagination: {
        page,
        limit: safeLimit,
        total,
        pages: Math.ceil(total / safeLimit),
      },
    };
  } catch (error) {
    logger.error('Get contacts error:', error);
    throw error;
  }
};

export const deleteContactGroup = async (groupId) => {
  try {
    await getContactGroupById(groupId);

    await prisma.contactGroup.delete({
      where: { id: groupId },
    });

    logger.info(`Contact group ${groupId} deleted`);
    return { message: 'Contact group deleted successfully' };
  } catch (error) {
    logger.error('Delete contact group error:', error);
    throw error;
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
