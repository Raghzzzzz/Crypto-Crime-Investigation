import express from 'express';
import { 
  getInvestigators, 
  getProfile, 
  getActivity, 
  createInvestigator, 
  updateInvestigator, 
  deleteInvestigator 
} from '../controllers/investigatorController.js';

const router = express.Router();

router.get('/', getInvestigators);
router.get('/profile', getProfile);
router.get('/activity', getActivity);
router.post('/', createInvestigator);
router.put('/:id', updateInvestigator);
router.delete('/:id', deleteInvestigator);

export default router;
