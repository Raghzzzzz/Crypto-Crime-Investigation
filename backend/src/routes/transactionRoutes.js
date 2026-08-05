import express from 'express';
import { 
  getTransactionByHash, 
  traceTransaction, 
  getLatestTransactions 
} from '../controllers/transactionController.js';

const router = express.Router();

router.get('/latest', getLatestTransactions);
router.get('/:hash', getTransactionByHash);
router.post('/trace', traceTransaction);

export default router;
