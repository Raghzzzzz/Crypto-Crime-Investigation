import express from 'express';
import { 
  getReports, 
  getReportById, 
  createReport, 
  exportReportPDF, 
  exportReportJSON 
} from '../controllers/reportController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/', getReports);
router.get('/:id', getReportById);
router.post('/', createReport);
router.get('/:id/export/pdf', exportReportPDF);
router.get('/:id/export/json', exportReportJSON);

export default router;
