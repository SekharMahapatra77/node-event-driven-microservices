const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { apiRateLimiter } = require('./middleware/rateLimiter');
const proxyRoutes = require('./routes/proxy.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security Header Middleware
app.use(helmet());

// CORS Middleware Configuration
app.use(cors({
  origin: '*', // Customize for production client domains
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id']
}));

// Apply Rate Limiting globally to all endpoints
app.use(apiRateLimiter);

// Gateway Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: 'api-gateway',
    timestamp: new Date().toISOString()
  });
});

// Proxy routes to User Service
app.use('/', proxyRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API Gateway: Route not found for ${req.method} ${req.originalUrl}`
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

module.exports = app;
