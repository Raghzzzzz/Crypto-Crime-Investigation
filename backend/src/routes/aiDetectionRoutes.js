import express from 'express';
import { getAnomalies, predictRisk, getModelMetrics, getConfusionMatrix } from '../controllers/aiDetectionController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get('/anomalies', authorize(PERMISSIONS.AI_DETECTION), getAnomalies);
router.get('/predict/:address', authorize(PERMISSIONS.AI_DETECTION), predictRisk);
router.get('/metrics', authorize(PERMISSIONS.AI_DETECTION), getModelMetrics);
router.get('/confusion-matrix', authorize(PERMISSIONS.AI_DETECTION), getConfusionMatrix);

export default router;
