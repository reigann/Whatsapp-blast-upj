import redis from 'redis';
import config from './env.js';
import logger from '../utils/logger.js';

const clientOptions = {
  socket: {
    host: config.redis.host,
    port: config.redis.port,
    reconnectStrategy: (retries) => {
      const delay = Math.min(retries * 50, 2000);
      return delay;
    },
  },
};

if (config.redis.password) {
  clientOptions.password = config.redis.password;
}

const client = redis.createClient(clientOptions);

client.on('error', (err) => {
  logger.error('Redis Client Error', err);
});

client.on('connect', () => {
  logger.info('Redis Client Connected');
});

client.on('ready', () => {
  logger.info('Redis Client Ready');
});

export default client;
