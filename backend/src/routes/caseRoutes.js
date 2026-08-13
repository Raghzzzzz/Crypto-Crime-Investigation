import express from 'express';
import { 
  getCases, 
  getCaseById, 
  createCase, 
  updateCase, 
  deleteCase 
} from '../controllers/caseController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth & investigative access guard
router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/', getCases);
router.get('/:id', getCaseById);
router.post('/', createCase);
router.put('/:id', updateCase);
router.delete('/:id', deleteCase);

export default router;
