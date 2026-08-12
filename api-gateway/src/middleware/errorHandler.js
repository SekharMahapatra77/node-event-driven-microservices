/**
 * Global Error Handler for API Gateway.
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[API Gateway Error] ${err.name || 'Error'}: ${err.message}`);
  if (err.stack) {
    console.error(err.stack);
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'API Gateway Error: Internal Server Error'
  });
};

module.exports = errorHandler;
