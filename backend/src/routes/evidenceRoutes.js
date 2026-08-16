import express from 'express';
import { getEvidence, createEvidence, verifyEvidenceIntegrity, applyLegalHold, getCustodyHistory, reviewEvidence } from '../controllers/evidenceController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { uploadEvidenceMiddleware } from '../middleware/uploadMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';
import dbService from '../services/dbService.js';
import auditService from '../services/auditService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked from altering case evidence

router.get('/', authorize(PERMISSIONS.EVIDENCE_VAULT), getEvidence);
router.post('/', authorize(PERMISSIONS.EVIDENCE_UPLOAD), uploadEvidenceMiddleware.single('file'), createEvidence);
router.post('/upload', authorize(PERMISSIONS.EVIDENCE_UPLOAD), uploadEvidenceMiddleware.single('file'), createEvidence);
router.post('/:id/verify', authorize(PERMISSIONS.EVIDENCE_VAULT), uploadEvidenceMiddleware.single('file'), verifyEvidenceIntegrity);
router.post('/:id/legal-hold', authorize(PERMISSIONS.EVIDENCE_VAULT), applyLegalHold);
router.get('/:id/custody', authorize(PERMISSIONS.EVIDENCE_VAULT), getCustodyHistory);
router.patch('/:id/review', authorize(PERMISSIONS.EVIDENCE_DELETE), reviewEvidence);
router.post('/:id/review', authorize(PERMISSIONS.EVIDENCE_DELETE), reviewEvidence);

router.delete('/:id', authorize(PERMISSIONS.EVIDENCE_DELETE), async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await dbService.softDeleteEvidence(id);
    if (!deleted) {
      return errorResponse(res, 'Evidence exhibit not found.', 404, 'ERR_EVIDENCE_NOT_FOUND');
    }
    await auditService.log({
      agentName: req.user ? req.user.name : 'Investigator',
      agentRole: req.user ? req.user.role : 'SENIOR_INVESTIGATOR',
      action: `EVIDENCE_PURGED: Exhibit ${id} archived from active vault`,
      resourceId: id
    });
    return successResponse(res, { id }, 'Evidence exhibit safely archived');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DELETE_EVIDENCE');
  }
});

export default router;
