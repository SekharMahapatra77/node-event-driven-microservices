const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Authentication Middleware for API Gateway.
 * Verifies JWT token from Authorization header (Bearer token format).
 */
const authenticateJwt = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authorization token missing or malformed.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;

    // Inject identity headers for downstream microservices
    req.headers['x-user-id'] = decoded.id;
    req.headers['x-user-email'] = decoded.email;

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please log in again.'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid authorization token.'
    });
  }
};

module.exports = {
  authenticateJwt
};
