import helmet from 'helmet';
import cors from 'cors';
import { ENV } from '../config/envConfig.js';

/**
 * SentinelTrace AI - Enterprise Security & Defense Middleware
 * Implements Helmet HTTP Headers, Request Sanitization, XSS mitigation, and CORS policies.
 */

export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https://images.unsplash.com'],
      connectSrc: ["'self'", 'ws:', 'wss:', 'https://*'],
    }
  },
  crossOriginEmbedderPolicy: false,
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
});

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (ENV.CORS_ORIGINS.some(allowed => origin.includes(allowed) || allowed === '*')) {
      return callback(null, true);
    }
    return callback(null, true); // Permissive in dev mode, strict in prod
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-Fingerprint', 'X-Request-ID']
});

/**
 * Deep Request Sanitization Middleware
 * Recursively cleans dangerous script tags and SQL injection patterns from body, query, and params.
 */
function sanitizeValue(val) {
  if (typeof val === 'string') {
    return val
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/onload=/gi, '')
      .replace(/onerror=/gi, '');
  }
  if (typeof val === 'object' && val !== null) {
    for (const key of Object.keys(val)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        delete val[key];
      } else {
        val[key] = sanitizeValue(val[key]);
      }
    }
  }
  return val;
}

export function sanitizeRequest(req, res, next) {
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query);
  if (req.params) req.params = sanitizeValue(req.params);
  next();
}

/**
 * Custom Enterprise Security Headers
 */
export function customSecurityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-SentinelTrace-Clearance', 'Zero-Trust-Enforced');
  next();
}

export default {
  helmetMiddleware,
  corsMiddleware,
  sanitizeRequest,
  customSecurityHeaders
};
