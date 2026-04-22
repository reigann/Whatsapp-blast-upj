/**
 * Helper utilities
 */

/**
 * Format phone number to international format
 * Input: "82812345678" or "+62812345678"
 * Output: "62812345678"
 */
export const formatPhoneNumber = (phone) => {
  let formatted = phone.replace(/\D/g, '');

  if (formatted.startsWith('0')) {
    formatted = '62' + formatted.substring(1);
  } else if (formatted.startsWith('62')) {
    // Already in correct format
  } else if (formatted.startsWith('8')) {
    formatted = '62' + formatted;
  }

  return formatted;
};

/**
 * Validate WhatsApp phone number format
 */
export const isValidPhoneNumber = (phone) => {
  const formatted = formatPhoneNumber(phone);
  // Indonesian WhatsApp numbers should be: 628... (11-13 digits)
  return /^628\d{8,11}$/.test(formatted);
};

/**
 * Parse template variables from string
 * e.g., "Hello {{name}}, your program is {{program}}"
 * Returns: ['name', 'program']
 */
export const extractTemplateVariables = (template) => {
  const regex = /\{\{(\w+)\}\}/g;
  const matches = [];
  let match;

  while ((match = regex.exec(template)) !== null) {
    if (!matches.includes(match[1])) {
      matches.push(match[1]);
    }
  }

  return matches;
};

/**
 * Replace template variables with actual values
 */
export const replaceTemplateVariables = (template, variables) => {
  let result = template;

  Object.keys(variables).forEach((key) => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    result = result.replace(regex, variables[key]);
  });

  return result;
};

/**
 * Calculate exponential backoff delay
 * Usage: for retry logic in queue
 */
export const getExponentialBackoffDelay = (retryCount) => {
  // 1 minute, 5 minutes, 15 minutes, 30 minutes, 1 hour
  const delays = [60000, 300000, 900000, 1800000, 3600000];
  return delays[Math.min(retryCount, delays.length - 1)];
};

/**
 * Limit number of items per page
 */
export const getPaginationParams = (page = 1, limit = 10) => {
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const safePage = Math.max(parseInt(page) || 1, 1);

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
};

export default {
  formatPhoneNumber,
  isValidPhoneNumber,
  extractTemplateVariables,
  replaceTemplateVariables,
  getExponentialBackoffDelay,
  getPaginationParams,
};
