import express from 'express';
import { 
  getGraphData, 
  expandNode, 
  tracePath, 
  detectClusters 
} from '../controllers/graphController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/', getGraphData);
router.post('/expand', expandNode);
router.post('/trace', tracePath);
router.post('/cluster', detectClusters);

export default router;
