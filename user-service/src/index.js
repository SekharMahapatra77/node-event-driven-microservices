const app = require('./app');
const config = require('./config/env');
const { connectDatabase, closeDatabase } = require('./config/database');
const { connectNats, closeNats } = require('./config/nats');

let server;

async function startServer() {
  try {
    // 1. Connect to MongoDB
    await connectDatabase();

    // 2. Connect to NATS Broker
    await connectNats();

    // 3. Start Express HTTP Server
    server = app.listen(config.port, () => {
      console.log(`====================================================`);
      console.log(`[User Service] Running on port ${config.port}`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('[User Service Fatal] Failed to start service:', err);
    process.exit(1);
  }
}

// Graceful Shutdown handler
async function gracefulShutdown(signal) {
  console.log(`\n[User Service] ${signal} received. Starting graceful shutdown...`);

  if (server) {
    server.close(() => {
      console.log('[User Service] HTTP server closed.');
    });
  }

  await closeNats();
  await closeDatabase();

  console.log('[User Service] Graceful shutdown completed.');
  process.exit(0);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer();
