import express from 'express';
import { getReports, generateReport, downloadReportPdf } from '../controllers/reportController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked from altering case evidence

router.get('/', authorize(PERMISSIONS.REPORTS), getReports);
router.post('/generate', authorize(PERMISSIONS.REPORTS), generateReport);
router.post('/', authorize(PERMISSIONS.REPORTS), generateReport);
router.get('/:id/pdf', authorize(PERMISSIONS.REPORTS), downloadReportPdf);

export default router;
