import express from 'express';
import { 
  getLatestBlocks, 
  getLatestTransactions, 
  getSmartContracts, 
  searchBlockchain 
} from '../controllers/blockchainController.js';

const router = express.Router();

router.get('/blocks', getLatestBlocks);
router.get('/transactions/latest', getLatestTransactions);
router.get('/contracts', getSmartContracts);
router.get('/search', searchBlockchain);

export default router;
