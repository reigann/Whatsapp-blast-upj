import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import config from '../config/env.js';
import logger from '../utils/logger.js';
import { ERROR_MESSAGES } from '../constants/index.js';
import { recordFailedLogin, isAccountLocked, clearFailedLogins } from './login-attempt.service.js';
import { logAuditEvent, AUDIT_ACTIONS } from './audit.service.js';

/**
 * Authentication Service with Security Enhancements
 */

export const register = async (username, email, password, fullName) => {
  try {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      const error = new Error(ERROR_MESSAGES.CONFLICT);
      error.statusCode = 409;
      throw error;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        fullName,
      },
    });

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
    };
  } catch (error) {
    logger.error('Register error:', error);
    throw error;
  }
};

export const login = async (username, password, ipAddress = null) => {
  try {
    // Check if account is locked
    const lockStatus = await isAccountLocked(username);
    if (lockStatus.locked) {
      const error = new Error(
        `Account locked due to too many failed login attempts. Try again after ${lockStatus.lockedUntil.toLocaleString()}`
      );
      error.statusCode = 429;

      // Log attempted login to locked account
      await logAuditEvent(
        AUDIT_ACTIONS.LOGIN_LOCKED,
        null,
        'User',
        null,
        { username },
        ipAddress
      );

      throw error;
    }

    // Find user by username
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      // Record failed login attempt
      await recordFailedLogin(username, ipAddress);

      // Log failed login
      await logAuditEvent(
        AUDIT_ACTIONS.LOGIN_FAILED,
        null,
        'User',
        null,
        { username, reason: 'user_not_found' },
        ipAddress
      );

      const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = 401;
      throw error;
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Record failed login attempt
      await recordFailedLogin(username, ipAddress);

      // Log failed login
      await logAuditEvent(
        AUDIT_ACTIONS.LOGIN_FAILED,
        null,
        'User',
        user.id,
        { username, reason: 'invalid_password' },
        ipAddress
      );

      const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = 401;
      throw error;
    }

    // Clear failed login attempts on successful login
    await clearFailedLogins(username);

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiry }
    );

    // Log successful login
    await logAuditEvent(
      AUDIT_ACTIONS.LOGIN_SUCCESS,
      user.id,
      'User',
      user.id,
      { username },
      ipAddress
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  } catch (error) {
    logger.error('Login error:', error);
    throw error;
  }
};

export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    return decoded;
  } catch (error) {
    logger.error('Token verification error:', error);
    throw error;
  }
};

export const refreshToken = async (token) => {
  try {
    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.statusCode = 404;
      throw error;
    }

    const newToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiry }
    );

    return newToken;
  } catch (error) {
    logger.error('Refresh token error:', error);
    throw error;
  }
};

export const getUserById = async (id) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.statusCode = 404;
      throw error;
    }

    return user;
  } catch (error) {
    logger.error('Get user error:', error);
    throw error;
  }
};

export default {
  register,
  login,
  verifyToken,
  refreshToken,
  getUserById,
};
