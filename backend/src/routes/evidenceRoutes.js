import express from 'express';
import { 
  getEvidenceList, 
  getEvidenceById, 
  uploadEvidence, 
  deleteEvidence 
} from '../controllers/evidenceController.js';

const router = express.Router();

router.get('/', getEvidenceList);
router.get('/:id', getEvidenceById);
router.post('/upload', uploadEvidence);
router.delete('/:id', deleteEvidence);

export default router;
