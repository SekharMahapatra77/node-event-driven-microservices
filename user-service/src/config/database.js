const mongoose = require('mongoose');
const config = require('./env');

/**
 * Connect to MongoDB database with retry logic.
 */
const connectDatabase = async (retries = 5, delay = 5000) => {
  while (retries) {
    try {
      await mongoose.connect(config.mongoUri);
      console.log(`[User Service] Connected to MongoDB database successfully.`);
      break;
    } catch (err) {
      console.error(`[User Service] MongoDB connection error (${retries} retries left):`, err.message);
      retries -= 1;
      if (retries === 0) {
        throw new Error('Failed to connect to MongoDB after multiple attempts.');
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

/**
 * Close MongoDB connection gracefully.
 */
const closeDatabase = async () => {
  try {
    await mongoose.connection.close();
    console.log('[User Service] MongoDB connection closed.');
  } catch (err) {
    console.error('[User Service] Error closing MongoDB connection:', err);
  }
};

module.exports = {
  connectDatabase,
  closeDatabase
};
