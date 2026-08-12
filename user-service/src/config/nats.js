const { connect, JSONCodec } = require('nats');
const config = require('./env');

let natsConnection = null;
const jsonCodec = JSONCodec();

/**
 * Connect to NATS message broker with status listeners for reconnect handling.
 */
const connectNats = async (retries = 10, delay = 3000) => {
  while (retries) {
    try {
      natsConnection = await connect({
        servers: [config.natsUrl],
        name: 'user-service-publisher',
        maxReconnectAttempts: -1, // retry infinitely on connection drop
        reconnectTimeWait: 2000,
      });

      console.log(`[User Service] Connected to NATS broker at ${config.natsUrl}`);

      // Listen for connection status changes asynchronously
      (async () => {
        for await (const status of natsConnection.status()) {
          console.log(`[User Service NATS Status] ${status.type}: ${JSON.stringify(status.data || {})}`);
        }
      })().catch((err) => console.error('[User Service NATS Status Error]', err));

      return natsConnection;
    } catch (err) {
      console.error(`[User Service] NATS connection error (${retries} retries remaining):`, err.message);
      retries -= 1;
      if (retries === 0) {
        throw new Error('Could not establish connection to NATS server.');
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

/**
 * Returns the active NATS connection.
 */
const getNatsClient = () => {
  if (!natsConnection) {
    throw new Error('NATS client has not been initialized. Call connectNats() first.');
  }
  return natsConnection;
};

/**
 * Drain and close NATS connection gracefully.
 */
const closeNats = async () => {
  if (natsConnection) {
    try {
      await natsConnection.drain();
      console.log('[User Service] NATS connection drained and closed gracefully.');
    } catch (err) {
      console.error('[User Service] Error closing NATS connection:', err);
    }
  }
};

module.exports = {
  connectNats,
  getNatsClient,
  closeNats,
  jsonCodec
};
