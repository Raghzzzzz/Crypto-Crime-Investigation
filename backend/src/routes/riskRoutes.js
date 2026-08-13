import express from 'express';
import { 
  calculateRiskScore, 
  getRiskFactors, 
  getFlaggedEntities 
} from '../controllers/riskController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.post('/score', calculateRiskScore);
router.get('/factors', getRiskFactors);
router.get('/flagged', getFlaggedEntities);

export default router;
