import { successResponse } from '../utils/apiResponse.js';

export const getSessionInfo = (req, res) => {
  return successResponse(res, {
    sessionId: req.headers['x-request-id'] || 'SES-ACTIVE',
    user: req.user ? { name: req.user.name, role: req.user.role, email: req.user.email } : null,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    securityClearance: req.user ? `${req.user.role} (Zero-Trust Verified)` : 'Unauthenticated',
    serverTimestamp: new Date().toISOString()
  }, 'Session telemetry retrieved');
};

export default {
  getSessionInfo
};
