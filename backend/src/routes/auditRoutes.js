import express from 'express';
import { getAuditLogs, getAuditLogById } from '../controllers/auditController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getAuditLogs);
router.get('/:id', getAuditLogById);

export default router;
