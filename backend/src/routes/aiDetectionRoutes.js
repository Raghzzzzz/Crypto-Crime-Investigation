import express from 'express';
import { 
  detectAnomalies, 
  classifyMixerPatterns, 
  explainModelDecision, 
  detectSmurfing 
} from '../controllers/aiDetectionController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.post('/detect-anomalies', detectAnomalies);
router.post('/classify-mixer', classifyMixerPatterns);
router.post('/explain-xai', explainModelDecision);
router.post('/detect-smurfing', detectSmurfing);

export default router;
