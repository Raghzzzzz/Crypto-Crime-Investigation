import express from 'express';
import { getRiskScore, getRiskDistribution } from '../controllers/riskController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get('/distribution', authorize(PERMISSIONS.RISK_SCORING), getRiskDistribution);
router.get('/score/:address', authorize(PERMISSIONS.RISK_SCORING), getRiskScore);
router.get('/factors/:address', authorize(PERMISSIONS.RISK_SCORING), getRiskScore);
router.get('/features/:address', authorize(PERMISSIONS.RISK_SCORING), getRiskScore);
router.get('/:address', authorize(PERMISSIONS.RISK_SCORING), getRiskScore);

export default router;
