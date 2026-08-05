export function errorHandler(err, req, res, next) {
  console.error('API Exception Encountered:', err);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Internal Enterprise Server Error',
    timestamp: new Date().toISOString(),
    requestId: `REQ-${Math.floor(100000 + Math.random() * 900000)}`
  });
}
