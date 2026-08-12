const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const config = {
  port: process.env.PORT || 3000,
  userServiceUrl: process.env.USER_SERVICE_URL || 'http://localhost:3001',
  jwtSecret: process.env.JWT_SECRET || 'default_fallback_jwt_secret',
};

const requiredEnvVars = ['USER_SERVICE_URL', 'JWT_SECRET'];
requiredEnvVars.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`[API Gateway Warn] ${key} is not set in environment. Falling back to default.`);
  }
});

module.exports = config;
