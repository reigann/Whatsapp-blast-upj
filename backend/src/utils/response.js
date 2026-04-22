/**
 * Standardized API Response Helper
 */

export const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date(),
  });
};

export const sendError = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
  res.status(statusCode).json({
    success: false,
    message,
    errors,
    timestamp: new Date(),
  });
};

export const sendPaginated = (res, data, pagination, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination,
    timestamp: new Date(),
  });
};

export default {
  sendSuccess,
  sendError,
  sendPaginated,
};
