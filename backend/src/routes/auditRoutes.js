import express from 'express';
import { getAuditLogs, getAuditStats } from '../controllers/auditController.js';
import { authenticateToken, requireAuth, authorize } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/logs', authorize(PERMISSIONS.AUDIT_LOGS), getAuditLogs);
router.get('/stats', authorize(PERMISSIONS.AUDIT_LOGS), getAuditStats);
router.get('/', authorize(PERMISSIONS.AUDIT_LOGS), getAuditLogs);

export default router;
