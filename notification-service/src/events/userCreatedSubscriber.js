const { getNatsClient, jsonCodec } = require('../config/nats');
const notificationService = require('../services/notification.service');
const { USER_CREATED_SUBJECT } = require('../../../shared/events/userCreatedContract');

/**
 * Subscribe to user.created event from NATS.
 */
const subscribeUserCreated = async () => {
  try {
    const nc = getNatsClient();
    console.log(`[Notification Subscriber] Subscribing to NATS subject: '${USER_CREATED_SUBJECT}'...`);

    const sub = nc.subscribe(USER_CREATED_SUBJECT, { queue: 'notification-service-group' });

    (async () => {
      for await (const msg of sub) {
        try {
          const eventPayload = jsonCodec.decode(msg.data);
          console.log(`[Notification Subscriber] Event received on '${msg.subject}':`, JSON.stringify(eventPayload));

          await notificationService.handleUserCreatedEvent(eventPayload);
        } catch (msgError) {
          console.error('[Notification Subscriber Error] Error processing event message:', msgError.message);
        }
      }
    })().catch((err) => {
      console.error('[Notification Subscriber Error] Subscription stream failed:', err);
    });

  } catch (err) {
    console.error(`[Notification Subscriber Error] Failed to subscribe to ${USER_CREATED_SUBJECT}:`, err.message);
    throw err;
  }
};

module.exports = {
  subscribeUserCreated
};
