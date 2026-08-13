import express from 'express';
import { 
  getWalletInfo, 
  getWalletTransactions, 
  getWalletLabels, 
  trackWallet 
} from '../controllers/walletController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/:address', getWalletInfo);
router.get('/:address/transactions', getWalletTransactions);
router.get('/:address/labels', getWalletLabels);
router.post('/track', trackWallet);

export default router;
