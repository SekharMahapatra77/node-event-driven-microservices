const app = require('./app');
const config = require('./config/env');
const { connectDatabase, closeDatabase } = require('./config/database');
const { connectNats, closeNats } = require('./config/nats');
const { subscribeUserCreated } = require('./events/userCreatedSubscriber');

let server;

async function startServer() {
  try {
    // 1. Connect to MongoDB
    await connectDatabase();

    // 2. Connect to NATS Broker
    await connectNats();

    // 3. Start Event Subscriber
    await subscribeUserCreated();

    // 4. Start HTTP Server
    server = app.listen(config.port, () => {
      console.log(`====================================================`);
      console.log(`[Notification Service] Running on port ${config.port}`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('[Notification Service Fatal] Failed to start service:', err);
    process.exit(1);
  }
}

async function gracefulShutdown(signal) {
  console.log(`\n[Notification Service] ${signal} received. Starting graceful shutdown...`);

  if (server) {
    server.close(() => {
      console.log('[Notification Service] HTTP server closed.');
    });
  }

  await closeNats();
  await closeDatabase();

  console.log('[Notification Service] Graceful shutdown completed.');
  process.exit(0);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer();
