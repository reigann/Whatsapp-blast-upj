import app from './app.js';
import config from './config/env.js';
import logger from './utils/logger.js';
import messageQueueProcessor from './queues/message.queue.js';

const PORT = config.port;
let isShuttingDown = false;

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${config.node_env}`);
});

/**
 * Graceful Shutdown
 */
const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  logger.info(`${signal} signal received: closing HTTP server`);

  server.close(async () => {
    logger.info('HTTP server closed');

    try {
      // Close queue connections
      await messageQueueProcessor.cleanupQueue();
    } catch (error) {
      logger.error('Queue cleanup error during shutdown:', error);
    }

    process.exit(exitCode);
  });
};

process.on('SIGTERM', () => {
  void shutdown('SIGTERM', 0);
});

process.on('SIGINT', () => {
  void shutdown('SIGINT', 0);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
});

export default server;
