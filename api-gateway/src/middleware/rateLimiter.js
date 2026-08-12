const rateLimit = require('express-rate-limit');

/**
 * Rate Limiter Middleware for API Gateway.
 * Limits requests per IP within a specified time window.
 */
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

module.exports = {
  apiRateLimiter
};
