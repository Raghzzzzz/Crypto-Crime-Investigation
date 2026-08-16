import express from 'express';
import { getOverview, getLeaderboard, getPerformance } from '../controllers/analyticsController.js';
import { authenticateToken, requireAuth, authorize } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/overview', authorize(PERMISSIONS.INVESTIGATOR_ANALYTICS), getOverview);
router.get('/leaderboard', authorize(PERMISSIONS.INVESTIGATOR_ANALYTICS), getLeaderboard);
router.get('/performance', authorize(PERMISSIONS.INVESTIGATOR_ANALYTICS), getPerformance);
router.get('/', authorize(PERMISSIONS.INVESTIGATOR_ANALYTICS), getOverview);

export default router;
