const mongoose = require('mongoose');
const config = require('./env');

const connectDatabase = async (retries = 5, delay = 5000) => {
  while (retries) {
    try {
      await mongoose.connect(config.mongoUri);
      console.log('[Notification Service] Connected to MongoDB database successfully.');
      break;
    } catch (err) {
      console.error(`[Notification Service] MongoDB connection error (${retries} retries left):`, err.message);
      retries -= 1;
      if (retries === 0) {
        throw new Error('Failed to connect to Notification Service MongoDB.');
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

const closeDatabase = async () => {
  try {
    await mongoose.connection.close();
    console.log('[Notification Service] MongoDB connection closed.');
  } catch (err) {
    console.error('[Notification Service] Error closing MongoDB connection:', err);
  }
};

module.exports = {
  connectDatabase,
  closeDatabase
};
