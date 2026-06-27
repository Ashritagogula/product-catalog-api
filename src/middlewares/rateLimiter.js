const redisClient = require('../config/redis');
const env = require('../config/env');

const rateLimiter = async (req, res, next) => {
  const clientIp = req.ip || req.connection.remoteAddress;
  const key = `rate_limit:${clientIp}`;

  try {
    const currentCount = await redisClient.incr(key);

    if (currentCount === 1) {
      await redisClient.expire(key, env.RATE_LIMIT_WINDOW_SECONDS);
    }

    if (currentCount > env.RATE_LIMIT_MAX_REQUESTS) {
      const ttl = await redisClient.ttl(key);
      res.setHeader('Retry-After', ttl > 0 ? ttl : env.RATE_LIMIT_WINDOW_SECONDS);
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.'
      });
    }

    next();
  } catch (err) {
    console.error('Rate Limiter Error:', err);
    // If Redis is down, fail open (allow request) as per FAQ fallback recommendation.
    next();
  }
};

module.exports = rateLimiter;
