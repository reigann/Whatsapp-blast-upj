import { PrismaClient } from '@prisma/client';
import config from './env.js';
import logger from '../utils/logger.js';

/**
 * Prisma Client Configuration
 * Disable debug logging in production to prevent sensitive data exposure
 */
const isProduction = config.node_env === 'production';

const logLevel = isProduction ? [] : [
  {
    emit: 'event',
    level: 'query',
  },
  {
    emit: 'stdout',
    level: 'error',
  },
  {
    emit: 'stdout',
    level: 'warn',
  },
];

const prisma = new PrismaClient({
  log: logLevel,
});

// Only log queries in development
if (!isProduction && logLevel.length > 0) {
  prisma.$on('query', (e) => {
    logger.debug(`Query: ${e.query}`);
    logger.debug(`Params: ${e.params}`);
    logger.debug(`Duration: ${e.duration}ms`);
  });
}

export default prisma;
