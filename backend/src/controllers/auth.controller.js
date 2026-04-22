import * as authService from '../services/auth.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { validateLogin } from '../utils/validators.js';
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * Authentication Controller
 */

export const login = async (req, res, next) => {
  try {
    const { error, value } = validateLogin(req.body);

    if (error) {
      return sendError(res, error.details[0].message, 400);
    }

    // Get IP address from request
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    const result = await authService.login(value.username, value.password, ipAddress);

    sendSuccess(res, result, SUCCESS_MESSAGES.LOGIN_SUCCESS, 200);
  } catch (error) {
    logger.error('Login error:', error);
    next(error);
  }
};

export const logout = (req, res) => {
  // JWT is stateless, so logout is just client-side
  sendSuccess(res, {}, SUCCESS_MESSAGES.LOGOUT_SUCCESS, 200);
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user.id);
    sendSuccess(res, user, 'Success', 200);
  } catch (error) {
    logger.error('Get current user error:', error);
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return sendError(res, ERROR_MESSAGES.INVALID_TOKEN, 401);
    }

    const newToken = await authService.refreshToken(token);

    sendSuccess(res, { token: newToken }, 'Token refreshed successfully', 200);
  } catch (error) {
    logger.error('Refresh token error:', error);
    next(error);
  }
};

export default {
  login,
  logout,
  getCurrentUser,
  refreshToken,
};
