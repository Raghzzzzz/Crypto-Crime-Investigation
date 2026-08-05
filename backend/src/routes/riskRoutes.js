import express from 'express';
import { 
  getRiskScore, 
  getRiskFactors, 
  getFeatureImportance 
} from '../controllers/riskController.js';

const router = express.Router();

router.get('/factors/:wallet', getRiskFactors);
router.get('/features/:wallet', getFeatureImportance);
router.get('/:wallet', getRiskScore);

export default router;
