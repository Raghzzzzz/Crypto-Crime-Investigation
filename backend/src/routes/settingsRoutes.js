import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { authenticateToken, requireAuth, authorize } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/', authorize(PERMISSIONS.SYSTEM_SETTINGS), getSettings);
router.put('/', authorize(PERMISSIONS.SYSTEM_SETTINGS), updateSettings);

export default router;
