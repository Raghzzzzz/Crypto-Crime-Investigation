import express from 'express';
import { getNetworkNodes } from '../controllers/networkController.js';
import { authenticateToken, requireAuth, authorize } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/nodes', authorize(PERMISSIONS.PLATFORM_MONITORING), getNetworkNodes);
router.get('/', authorize(PERMISSIONS.PLATFORM_MONITORING), getNetworkNodes);

export default router;
