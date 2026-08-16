import express from 'express';
import http from 'http';
import path from 'path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';

import { ENV } from './src/config/envConfig.js';
import { initWebSocket } from './src/services/websocketService.js';
import { requestLogger } from './src/middleware/loggerMiddleware.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { helmetMiddleware, corsMiddleware, sanitizeRequest, customSecurityHeaders } from './src/middleware/securityMiddleware.js';
import { apiRateLimiter } from './src/middleware/rateLimiter.js';
import { swaggerSpec } from './src/utils/swaggerSpec.js';

// Route Imports
import authRoutes from './src/routes/authRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import graphRoutes from './src/routes/graphRoutes.js';
import caseRoutes from './src/routes/caseRoutes.js';
import evidenceRoutes from './src/routes/evidenceRoutes.js';
import walletRoutes from './src/routes/walletRoutes.js';
import transactionRoutes from './src/routes/transactionRoutes.js';
import reportRoutes from './src/routes/reportRoutes.js';
import auditRoutes from './src/routes/auditRoutes.js';
import settingsRoutes from './src/routes/settingsRoutes.js';
import networkRoutes from './src/routes/networkRoutes.js';
import analyticsRoutes from './src/routes/analyticsRoutes.js';
import feedbackRoutes from './src/routes/feedbackRoutes.js';
import blockchainRoutes from './src/routes/blockchainRoutes.js';
import riskRoutes from './src/routes/riskRoutes.js';
import aiDetectionRoutes from './src/routes/aiDetectionRoutes.js';
import investigatorRoutes from './src/routes/investigatorRoutes.js';
import sessionRoutes from './src/routes/sessionRoutes.js';
import inboxRoutes from './src/routes/inboxRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const PORT = ENV.PORT || 5000;

// Initialize WebSocket Real-Time Gateway Engine
initWebSocket(server);

// Core Security & Compression Middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compression());
app.use(cookieParser(ENV.COOKIE_SECRET));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(sanitizeRequest);
app.use(customSecurityHeaders);
app.use(requestLogger);

// Global API Rate Limiting (Protects against volumetric DDoS & scraping)
app.use('/api', apiRateLimiter);

// OpenAPI / Swagger Specification Endpoint
app.get('/api/v1/docs', (req, res) => {
  res.json(swaggerSpec);
});

// API v1 Gateway Route Bindings
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/graph', graphRoutes);
app.use('/api/v1/cases', caseRoutes);
app.use('/api/v1/evidence', evidenceRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/transaction', transactionRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/network', networkRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/blockchain', blockchainRoutes);
app.use('/api/v1/risk', riskRoutes);
app.use('/api/v1/ai', aiDetectionRoutes);
app.use(['/api/v1/investigator', '/api/v1/users'], investigatorRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/inbox', inboxRoutes);

// Health & Telemetry Gateway Endpoints
app.get(['/health', '/api/v1/health'], (req, res) => {
  res.json({
    status: 'UP',
    service: 'SentinelTrace Enterprise Forensic Core',
    version: '2.6.4',
    securityClearance: 'Zero-Trust Enforced',
    fipsCompliance: 'FIPS 180-4 / ISO 27001 Active',
    timestamp: new Date().toISOString()
  });
});

// Serve static React production bundle from ../dist
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback to index.html for Single-Page Application (SPA) Routing
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// Global Error Handler Middleware
app.use(errorHandler);

// Start Server Listen
server.listen(PORT, () => {
  console.log(`\x1b[32m=================================================================\x1b[0m`);
  console.log(`\x1b[32m  SentinelTrace AI - Enterprise Backend Listening on :${PORT}\x1b[0m`);
  console.log(`\x1b[36m  OpenAPI Documentation : http://localhost:${PORT}/api/v1/docs\x1b[0m`);
  console.log(`\x1b[36m  Health Telemetry      : http://localhost:${PORT}/health\x1b[0m`);
  console.log(`\x1b[32m=================================================================\x1b[0m`);
});

export { app, server };
