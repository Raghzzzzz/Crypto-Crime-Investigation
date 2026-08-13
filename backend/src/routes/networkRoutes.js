import express from 'express';
import { getNetworkNodes, getMempoolAlerts } from '../controllers/networkController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/nodes', getNetworkNodes);
router.get('/mempool', getMempoolAlerts);

export default router;
