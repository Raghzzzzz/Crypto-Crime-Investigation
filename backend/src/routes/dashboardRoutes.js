import express from 'express';
import { getDashboardStats, getDashboardBriefing } from '../controllers/dashboardController.js';
import { authenticateToken, requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/stats', getDashboardStats);
router.get('/briefing', getDashboardBriefing);

export default router;
