import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initWebSocket } from './src/services/websocketService.js';
import { requestLogger } from './src/middleware/loggerMiddleware.js';
import { errorHandler } from './src/middleware/errorHandler.js';

import dashboardRoutes from './src/routes/dashboardRoutes.js';
import graphRoutes from './src/routes/graphRoutes.js';
import caseRoutes from './src/routes/caseRoutes.js';
import evidenceRoutes from './src/routes/evidenceRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Initialize WebSocket Engine
initWebSocket(server);

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(requestLogger);

// API Route Bindings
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
app.use('/api/v1/investigator', investigatorRoutes);
app.use('/api/v1/sessions', sessionRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'UP', service: 'SentinelTrace Backend Core', timestamp: new Date() });
});

// Serve static frontend build from ../dist
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback to index.html for Single-Page Application (SPA) routing
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// Global Error Handler Middleware
app.use(errorHandler);

server.listen(PORT, () => {
  console.log(`SentinelTrace Enterprise Full-Stack Platform listening live on http://localhost:${PORT}`);
});
