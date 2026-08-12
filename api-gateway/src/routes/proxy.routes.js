const express = require('express');
const proxy = require('express-http-proxy');
const config = require('../config/env');
const { authenticateJwt } = require('../middleware/auth');

const router = express.Router();

/**
 * Proxy configuration helper to decorate requests sent downstream.
 */
const proxyOptions = {
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    // Preserve custom user identity headers set by authentication middleware
    if (srcReq.user) {
      proxyReqOpts.headers['x-user-id'] = srcReq.user.id;
      proxyReqOpts.headers['x-user-email'] = srcReq.user.email;
    }
    return proxyReqOpts;
  },
  proxyErrorHandler: (err, res, next) => {
    console.error('[API Gateway Proxy Error] Downstream service unreachable:', err.message);
    res.status(503).json({
      success: false,
      message: 'Service Unavailable. Could not connect to User Service.'
    });
  }
};

// Protected routes (require valid JWT)
router.use('/api/users/me', authenticateJwt, proxy(config.userServiceUrl, {
  ...proxyOptions,
  proxyReqPathResolver: (req) => '/api/users/me'
}));

// Public user service proxy (registration, login, health check)
router.use('/api/users', proxy(config.userServiceUrl, {
  ...proxyOptions,
  proxyReqPathResolver: (req) => `/api/users${req.url}`
}));

module.exports = router;
