const { connect, JSONCodec } = require('nats');
const config = require('./env');

let natsConnection = null;
const jsonCodec = JSONCodec();

const connectNats = async (retries = 10, delay = 3000) => {
  while (retries) {
    try {
      natsConnection = await connect({
        servers: [config.natsUrl],
        name: 'notification-service-subscriber',
        maxReconnectAttempts: -1,
        reconnectTimeWait: 2000,
      });

      console.log(`[Notification Service] Connected to NATS broker at ${config.natsUrl}`);

      (async () => {
        for await (const status of natsConnection.status()) {
          console.log(`[Notification Service NATS Status] ${status.type}: ${JSON.stringify(status.data || {})}`);
        }
      })().catch((err) => console.error('[Notification Service NATS Status Error]', err));

      return natsConnection;
    } catch (err) {
      console.error(`[Notification Service] NATS connection error (${retries} retries left):`, err.message);
      retries -= 1;
      if (retries === 0) {
        throw new Error('Could not establish connection to NATS server.');
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

const getNatsClient = () => {
  if (!natsConnection) {
    throw new Error('NATS client has not been initialized. Call connectNats() first.');
  }
  return natsConnection;
};

const closeNats = async () => {
  if (natsConnection) {
    try {
      await natsConnection.drain();
      console.log('[Notification Service] NATS connection drained and closed gracefully.');
    } catch (err) {
      console.error('[Notification Service] Error closing NATS connection:', err);
    }
  }
};

module.exports = {
  connectNats,
  getNatsClient,
  closeNats,
  jsonCodec
};
