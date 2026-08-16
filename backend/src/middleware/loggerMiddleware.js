import { generateUuid } from '../utils/cryptoUtils.js';
import logger from '../utils/logger.js';

/**
 * SentinelTrace AI - Request Correlation & Latency Logger Middleware
 */
export function requestLogger(req, res, next) {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateUuid().slice(0, 8);
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    const meta = {
      requestId,
      method: req.method,
      url: req.originalUrl,
      status: statusCode,
      durationMs: duration,
      ip: req.ip || req.socket?.remoteAddress,
      user: req.user ? `${req.user.name} (${req.user.role})` : 'Anonymous'
    };

    if (statusCode >= 500) {
      logger.error(`HTTP ${req.method} ${req.originalUrl} ${statusCode} in ${duration}ms`, meta);
    } else if (statusCode >= 400) {
      logger.warn(`HTTP ${req.method} ${req.originalUrl} ${statusCode} in ${duration}ms`, meta);
    } else {
      logger.info(`HTTP ${req.method} ${req.originalUrl} ${statusCode} in ${duration}ms`, meta);
    }
  });

  next();
}

export default requestLogger;
