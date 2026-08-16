import express from 'express';
import { login, logout, getMe, refreshToken, resetPassword } from '../controllers/authController.js';
import { authenticateToken, requireAuth } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest, schemas } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/login', authRateLimiter, validateRequest({ bodySchema: schemas.login }), login);
router.post('/refresh', refreshToken);
router.post('/logout', authenticateToken, logout);
router.get('/me', authenticateToken, requireAuth, getMe);
router.post('/reset-password', resetPassword);

export default router;
