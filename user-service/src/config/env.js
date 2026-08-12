const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const config = {
  port: process.env.PORT || 3001,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/user_db',
  natsUrl: process.env.NATS_URL || 'nats://localhost:4222',
  jwtSecret: process.env.JWT_SECRET || 'default_fallback_jwt_secret',
};

const requiredEnvVars = ['MONGO_URI', 'NATS_URL', 'JWT_SECRET'];
requiredEnvVars.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`[User Service Warn] ${key} is not set in environment. Falling back to default.`);
  }
});

module.exports = config;
