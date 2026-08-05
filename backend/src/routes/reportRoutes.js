import express from 'express';
import { 
  getReports, 
  getReportById, 
  generateReport, 
  exportReport 
} from '../controllers/reportController.js';

const router = express.Router();

router.get('/', getReports);
router.get('/:id', getReportById);
router.post('/generate', generateReport);
router.post('/export', exportReport);

export default router;
