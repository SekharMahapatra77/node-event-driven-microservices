const app = require('./app');
const config = require('./config/env');

let server;

function startServer() {
  server = app.listen(config.port, () => {
    console.log(`====================================================`);
    console.log(`[API Gateway] Running on port ${config.port}`);
    console.log(`[API Gateway] Forwarding to User Service: ${config.userServiceUrl}`);
    console.log(`====================================================`);
  });
}

function gracefulShutdown(signal) {
  console.log(`\n[API Gateway] ${signal} received. Shutting down HTTP server...`);
  if (server) {
    server.close(() => {
      console.log('[API Gateway] HTTP server closed gracefully.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer();
