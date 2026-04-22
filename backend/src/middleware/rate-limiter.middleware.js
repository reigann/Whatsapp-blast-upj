import rateLimit from 'express-rate-limit';

/**
 * Login Rate Limiter
 * Max 5 attempts per 15 minutes per IP
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: {
    success: false,
    message: 'Too many login attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for admin or trusted IPs if needed
  skip: (req) => {
    // Can add logic here for trusted IPs
    return false;
  },
});

/**
 * General API Rate Limiter
 * Max 100 requests per minute per IP
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: {
    success: false,
    message: 'Too many requests to this API, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip health check
  skip: (req) => req.path === '/health',
});

/**
 * Strict Rate Limiter for Sensitive Endpoints
 * Max 10 requests per 15 minutes per IP
 */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requests per window
  message: {
    success: false,
    message: 'Too many requests to this endpoint, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export default {
  loginLimiter,
  apiLimiter,
  strictLimiter,
};
