import axios from 'axios';
import config from '../config/env.js';
import logger from '../utils/logger.js';
import { replaceTemplateVariables } from '../utils/helpers.js';

/**
 * WhatsApp Meta Cloud API Service
 */

const api = axios.create({
  baseURL: config.meta.baseUrl,
  timeout: 30000,
});

/**
 * Send message via Meta WhatsApp Cloud API
 */
export const sendMessage = async (phoneId, accessToken, recipientNumber, message) => {
  try {
    const response = await api.post(
      `/${config.meta.apiVersion}/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipientNumber,
        type: 'text',
        text: {
          preview_url: true,
          body: message,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    logger.info(`Message sent to ${recipientNumber}: ${response.data.messages[0].id}`);

    return {
      success: true,
      messageId: response.data.messages[0].id,
      timestamp: new Date(),
    };
  } catch (error) {
    logger.error(`Failed to send message to ${recipientNumber}:`, error.response?.data || error.message);

    return {
      success: false,
      error: error.response?.data?.error?.message || error.message,
      timestamp: new Date(),
    };
  }
};

/**
 * Get message status from Meta API
 */
export const getMessageStatus = async (messageId, accessToken) => {
  try {
    const response = await api.get(`/${config.meta.apiVersion}/${messageId}`, {
      params: {
        fields: 'status',
      },
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.data.status;
  } catch (error) {
    logger.error(`Failed to get message status for ${messageId}:`, error.message);
    throw error;
  }
};

/**
 * Create template in Meta
 */
export const createTemplate = async (accessToken, businessAccountId, templateData) => {
  try {
    const response = await api.post(
      `/${config.meta.apiVersion}/${businessAccountId}/message_templates`,
      {
        name: templateData.name,
        language: 'id', // Indonesian
        category: 'MARKETING',
        components: [
          {
            type: 'BODY',
            text: templateData.body,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    logger.info(`Template created: ${response.data.id}`);

    return {
      success: true,
      templateId: response.data.id,
      status: response.data.status,
    };
  } catch (error) {
    logger.error('Failed to create template:', error.response?.data || error.message);

    return {
      success: false,
      error: error.response?.data?.error?.message || error.message,
    };
  }
};

/**
 * Get template list from Meta
 */
export const getTemplates = async (accessToken, businessAccountId) => {
  try {
    const response = await api.get(
      `/${config.meta.apiVersion}/${businessAccountId}/message_templates`,
      {
        params: {
          fields: 'id,name,status,language',
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data.data;
  } catch (error) {
    logger.error('Failed to get templates:', error.message);
    throw error;
  }
};

/**
 * Send template message (for approved templates)
 */
export const sendTemplateMessage = async (
  phoneId,
  accessToken,
  recipientNumber,
  templateName,
  parameters = []
) => {
  try {
    const response = await api.post(
      `/${config.meta.apiVersion}/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipientNumber,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: 'id',
          },
          components: parameters.length > 0 ? [{ type: 'body', parameters }] : undefined,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    logger.info(`Template message sent to ${recipientNumber}: ${response.data.messages[0].id}`);

    return {
      success: true,
      messageId: response.data.messages[0].id,
    };
  } catch (error) {
    logger.error(`Failed to send template message to ${recipientNumber}:`, error.response?.data || error.message);

    return {
      success: false,
      error: error.response?.data?.error?.message || error.message,
    };
  }
};

export default {
  sendMessage,
  getMessageStatus,
  createTemplate,
  getTemplates,
  sendTemplateMessage,
};
