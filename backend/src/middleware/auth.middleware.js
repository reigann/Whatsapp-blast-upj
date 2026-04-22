import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import { sendError } from '../utils/response.js';
import { ERROR_MESSAGES } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * JWT Authentication Middleware
 */
export const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error('Auth middleware error:', error);

    if (error.name === 'TokenExpiredError') {
      return sendError(res, ERROR_MESSAGES.TOKEN_EXPIRED, 401);
    }

    return sendError(res, ERROR_MESSAGES.INVALID_TOKEN, 401);
  }
};

/**
 * Optional Auth Middleware
 * Doesn't fail if token is missing, but decodes if present
 */
export const optionalAuthMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, config.jwt.secret);
      req.user = decoded;
    }

    next();
  } catch (error) {
    logger.error('Optional auth middleware error:', error);
    // Don't fail, just continue without user data
    next();
  }
};

/**
 * Role-based Authorization Middleware
 */
export const authorizeRole = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 401);
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, ERROR_MESSAGES.UNAUTHORIZED, 403);
    }

    next();
  };
};

export default {
  authMiddleware,
  optionalAuthMiddleware,
  authorizeRole,
};
