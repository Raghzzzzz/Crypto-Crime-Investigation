import express from 'express';
import { 
  getAIMetrics, 
  getConfusionMatrix, 
  getROCCurve, 
  getSHAPValues, 
  getGraphSAGEConfig 
} from '../controllers/aiDetectionController.js';

const router = express.Router();

router.get('/metrics', getAIMetrics);
router.get('/confusion-matrix', getConfusionMatrix);
router.get('/roc', getROCCurve);
router.get('/shap', getSHAPValues);
router.get('/graphsage', getGraphSAGEConfig);

export default router;
