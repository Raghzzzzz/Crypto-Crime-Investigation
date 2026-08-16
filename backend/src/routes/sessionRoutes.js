import express from 'express';
import { getSessionInfo } from '../controllers/sessionController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/info', authenticateToken, getSessionInfo);
router.get('/', authenticateToken, getSessionInfo);

export default router;
