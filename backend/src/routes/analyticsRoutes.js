import express from 'express';
import { getOverview, getLeaderboard, getPerformance } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/overview', getOverview);
router.get('/leaderboard', getLeaderboard);
router.get('/performance', getPerformance);

export default router;
