/**
 * Global Error Handling Middleware for Notification Service.
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[Notification Service Error] ${err.name || 'Error'}: ${err.message}`);
  if (err.stack) {
    console.error(err.stack);
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
};

module.exports = errorHandler;
