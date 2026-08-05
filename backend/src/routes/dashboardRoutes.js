import express from 'express';
import { getDashboardStats, getAIBriefing } from '../controllers/dashboardController.js';

const router = express.Router();
router.get('/stats', getDashboardStats);
router.get('/briefing', getAIBriefing);

export default router;
