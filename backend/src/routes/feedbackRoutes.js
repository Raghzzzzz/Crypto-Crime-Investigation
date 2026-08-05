import express from 'express';
import { 
  submitFeedback, 
  getFeedbackList, 
  getFeedbackById, 
  deleteFeedback 
} from '../controllers/feedbackController.js';

const router = express.Router();

router.post('/', submitFeedback);
router.get('/', getFeedbackList);
router.get('/:id', getFeedbackById);
router.delete('/:id', deleteFeedback);

export default router;
