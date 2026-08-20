import express from 'express';
import { getGraphData, findShortestPath, getSuspiciousClusters } from '../controllers/graphController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get(['/', '/topology'], authorize(PERMISSIONS.GRAPH_ANALYSIS), getGraphData);
router.get('/path', authorize(PERMISSIONS.GRAPH_ANALYSIS), findShortestPath);
router.post('/shortest-path', authorize(PERMISSIONS.GRAPH_ANALYSIS), findShortestPath);
router.get(['/clusters/:address', '/node/:wallet'], authorize(PERMISSIONS.GRAPH_ANALYSIS), getSuspiciousClusters);
router.get('/heatmap', authorize(PERMISSIONS.GRAPH_ANALYSIS), getGraphData);

export default router;
