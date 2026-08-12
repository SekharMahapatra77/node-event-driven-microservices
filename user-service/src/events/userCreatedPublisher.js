const { getNatsClient, jsonCodec } = require('../config/nats');
const { USER_CREATED_SUBJECT, createUserCreatedEvent } = require('../../../shared/events/userCreatedContract');

/**
 * Publishes user.created event over NATS broker.
 * 
 * @param {Object} user 
 */
const publishUserCreated = async (user) => {
  try {
    const nc = getNatsClient();
    const eventPayload = createUserCreatedEvent(user);

    console.log(`[User Service Publisher] Publishing event '${USER_CREATED_SUBJECT}' for eventId: ${eventPayload.eventId}`);
    
    nc.publish(USER_CREATED_SUBJECT, jsonCodec.encode(eventPayload));
    
    return eventPayload;
  } catch (err) {
    console.error(`[User Service Publisher Error] Failed to publish ${USER_CREATED_SUBJECT} event:`, err.message);
    // Non-blocking for user HTTP flow, or log for retry mechanism
    throw err;
  }
};

module.exports = {
  publishUserCreated
};
