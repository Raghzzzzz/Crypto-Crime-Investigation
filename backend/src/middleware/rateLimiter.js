import rateLimit from 'express-rate-limit';
import { ENV } from '../config/envConfig.js';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * SentinelTrace AI - Rate Limiting & Anti-Brute-Force Engines
 */

export const authRateLimiter = rateLimit({
  windowMs: ENV.RATE_LIMIT_WINDOW_MS,
  max: ENV.RATE_LIMIT_MAX_AUTH,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many failed authentication attempts. Access locked for 15 minutes by SentinelTrace Security Engine.',
      429,
      'ERR_AUTH_RATE_LIMIT_EXCEEDED'
    );
  }
});

export const apiRateLimiter = rateLimit({
  windowMs: ENV.RATE_LIMIT_WINDOW_MS,
  max: ENV.RATE_LIMIT_MAX_API,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'API rate limit exceeded. Please throttle investigator requests.',
      429,
      'ERR_API_RATE_LIMIT_EXCEEDED'
    );
  }
});

export default {
  authRateLimiter,
  apiRateLimiter
};
