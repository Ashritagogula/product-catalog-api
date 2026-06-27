const redis = require('redis');
const env = require('./env');

const client = redis.createClient({
  url: env.REDIS_URL
});

client.on('error', (err) => {
  console.error('Redis Client Error', err);
  // Do not crash the app immediately on redis error to allow fallback strategies if necessary,
  // but we will log it. For this task, failing gracefully or logging is enough.
});

// Connect immediately, although in a real app we might await this in app.js
(async () => {
  try {
    await client.connect();
    console.log('Connected to Redis');
  } catch (err) {
    console.error('Failed to connect to Redis', err);
  }
})();

module.exports = client;
