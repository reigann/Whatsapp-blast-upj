import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'xss-clean';
import config from './config/env.js';
import routes from './routes/index.js';
import errorHandlerMiddleware from './middleware/error-handler.js';
import { apiLimiter } from './middleware/rate-limiter.middleware.js';
import logger from './utils/logger.js';

const app = express();

/**
 * Middleware
 */

// Security - Helmet
app.use(helmet());

// CORS
app.use(
  cors({
    origin: config.cors.origin,
    credentials: true,
    maxAge: 86400, // 24 hours
  })
);

// Body parser - Reduced limits for security
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ limit: '2mb', extended: true }));

// Input Sanitization - XSS Protection
app.use(mongoSanitize());

// General API Rate Limiting
app.use('/api/', apiLimiter);

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

/**
 * Routes
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'WhatsApp Blast UPJ Backend API is running',
    endpoints: {
      health: '/api/v1/health',
      apiBase: '/api/v1',
    },
    timestamp: new Date(),
  });
});

app.use('/api/v1', routes);

/**
 * 404 Handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
  });
});

/**
 * Error Handler (must be last)
 */
app.use(errorHandlerMiddleware);

export default app;
