const { v4: uuidv4 } = require('uuid');

/**
 * Shared Event Contract for user.created event.
 */
const USER_CREATED_SUBJECT = 'user.created';

/**
 * Constructs a standardized user.created event payload.
 * 
 * @param {Object} user 
 * @param {string} user.id 
 * @param {string} user.email 
 * @param {string} user.name 
 * @returns {Object} Event object with unique eventId and ISO timestamp
 */
function createUserCreatedEvent(user) {
  return {
    eventId: uuidv4(),
    eventType: USER_CREATED_SUBJECT,
    timestamp: new Date().toISOString(),
    data: {
      userId: user.id || user._id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt || new Date().toISOString()
    }
  };
}

module.exports = {
  USER_CREATED_SUBJECT,
  createUserCreatedEvent
};
