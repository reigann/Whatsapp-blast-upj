import Queue from 'bull';
import config from './env.js';
import logger from '../utils/logger.js';

const redisOptions = {
  host: config.redis.host,
  port: config.redis.port,
};

if (config.redis.password) {
  redisOptions.password = config.redis.password;
}

const messageQueue = new Queue('message-queue', {
  redis: redisOptions,
});

// Queue event handlers
messageQueue.on('completed', (job) => {
  logger.info(`Job ${job.id} completed`);
});

messageQueue.on('failed', (job, err) => {
  logger.error(`Job ${job.id} failed: ${err.message}`);
});

messageQueue.on('error', (err) => {
  logger.error('Queue error:', err);
});

export default messageQueue;
