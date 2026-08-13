import express from 'express';
import { 
  getEvidenceList, 
  getEvidenceById, 
  uploadEvidence, 
  deleteEvidence 
} from '../controllers/evidenceController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/', getEvidenceList);
router.get('/:id', getEvidenceById);
router.post('/upload', uploadEvidence);
router.delete('/:id', deleteEvidence);

export default router;
