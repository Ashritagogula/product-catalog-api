require('dotenv').config();

const env = {
  DATABASE_URL: process.env.DATABASE_URL,
  REDIS_URL: process.env.REDIS_URL,
  PORT: process.env.PORT || 8080,
  CACHE_TTL_SECONDS: parseInt(process.env.CACHE_TTL_SECONDS, 10) || 60,
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 50,
  RATE_LIMIT_WINDOW_SECONDS: parseInt(process.env.RATE_LIMIT_WINDOW_SECONDS, 10) || 60,
};

// Validate required environment variables
const required = ['DATABASE_URL', 'REDIS_URL'];
required.forEach((key) => {
  if (!env[key]) {
    console.error(`FATAL ERROR: Environment variable ${key} is required.`);
    process.exit(1);
  }
});

module.exports = env;
