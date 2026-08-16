import { errorResponse } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';

/**
 * SentinelTrace AI - Centralized Global Error Handler Middleware
 */
export function errorHandler(err, req, res, next) {
  logger.error(`[Unhandled Exception] ${err.message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip
  });

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const errorCode = err.code || 'ERR_INTERNAL_SERVER';
  const message = err.message || 'An unexpected error occurred in SentinelTrace Forensic Core.';

  return errorResponse(res, message, statusCode, errorCode, process.env.NODE_ENV === 'development' ? err.stack : null);
}

export default errorHandler;
