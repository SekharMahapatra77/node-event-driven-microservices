const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const config = {
  port: process.env.PORT || 3002,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/notification_db',
  natsUrl: process.env.NATS_URL || 'nats://localhost:4222'
};

const requiredEnvVars = ['MONGO_URI', 'NATS_URL'];
requiredEnvVars.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`[Notification Service Warn] ${key} is not set in environment. Falling back to default.`);
  }
});

module.exports = config;
