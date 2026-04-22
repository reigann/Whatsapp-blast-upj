/**
 * Application Constants
 */

export const CAMPAIGN_STATUS = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

export const MESSAGE_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
  FAILED: 'failed',
};

export const TEMPLATE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ARCHIVED: 'archived',
};

export const USER_ROLE = {
  ADMIN: 'admin',
  OPERATOR: 'operator',
};

export const RATE_LIMIT = {
  MESSAGES_PER_MINUTE: 60, // 1 message per second
  WINDOW_MINUTES: 1,
};

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid username or password',
  TOKEN_EXPIRED: 'Token has expired',
  INVALID_TOKEN: 'Invalid token',
  UNAUTHORIZED: 'Unauthorized access',
  NOT_FOUND: 'Resource not found',
  CONFLICT: 'Resource already exists',
  INVALID_INPUT: 'Invalid input data',
  SERVER_ERROR: 'Internal server error',
  CAMPAIGN_NOT_RUNNING: 'Campaign is not running',
  INVALID_PHONE: 'Invalid phone number format',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
};

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  CAMPAIGN_CREATED: 'Campaign created successfully',
  CAMPAIGN_UPDATED: 'Campaign updated successfully',
  CAMPAIGN_STARTED: 'Campaign started successfully',
  CAMPAIGN_PAUSED: 'Campaign paused successfully',
  CAMPAIGN_RESUMED: 'Campaign resumed successfully',
  TEMPLATE_CREATED: 'Template created successfully',
  TEMPLATE_UPDATED: 'Template updated successfully',
  CONTACTS_IMPORTED: 'Contacts imported successfully',
};

export default {
  CAMPAIGN_STATUS,
  MESSAGE_STATUS,
  TEMPLATE_STATUS,
  USER_ROLE,
  RATE_LIMIT,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
