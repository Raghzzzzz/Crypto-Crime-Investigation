import express from 'express';
import { getGraphData, findShortestPath, getSuspiciousClusters } from '../controllers/graphController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get('/', authorize(PERMISSIONS.GRAPH_ANALYSIS), getGraphData);
router.get('/path', authorize(PERMISSIONS.GRAPH_ANALYSIS), findShortestPath);
router.get('/clusters/:address', authorize(PERMISSIONS.GRAPH_ANALYSIS), getSuspiciousClusters);

export default router;
