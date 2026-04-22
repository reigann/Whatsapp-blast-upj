import logger from '../utils/logger.js';
import { sendError } from '../utils/response.js';
import { ERROR_MESSAGES } from '../constants/index.js';

/**
 * Error Handler Middleware
 */
export const errorHandlerMiddleware = (err, req, res, next) => {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Validation Error (Joi)
  if (err.isJoi) {
    return sendError(
      res,
      'Validation error',
      400,
      err.details.map((d) => ({
        field: d.context.label || d.path.join('.'),
        message: d.message,
      }))
    );
  }

  // Known error types
  if (err.statusCode) {
    return sendError(res, err.message, err.statusCode);
  }

  // Default error
  return sendError(res, ERROR_MESSAGES.SERVER_ERROR, 500);
};

export default errorHandlerMiddleware;
