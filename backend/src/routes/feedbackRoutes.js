import express from 'express';
import { submitFeedback, getFeedback } from '../controllers/feedbackController.js';
import { authenticateToken, requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/', getFeedback);
router.post('/', submitFeedback);

export default router;
