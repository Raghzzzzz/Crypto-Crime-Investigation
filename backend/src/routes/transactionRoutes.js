import express from 'express';
import { 
  getTransactionDetails, 
  decodeRawTransaction, 
  getUTXOFlow 
} from '../controllers/transactionController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/:hash', getTransactionDetails);
router.post('/decode', decodeRawTransaction);
router.get('/:hash/flow', getUTXOFlow);

export default router;
