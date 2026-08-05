import express from 'express';
import { 
  getWalletByAddress, 
  getWalletHistory, 
  getWalletRisk, 
  getConnectedWallets 
} from '../controllers/walletController.js';

const router = express.Router();

router.get('/:address', getWalletByAddress);
router.get('/:address/history', getWalletHistory);
router.get('/:address/risk', getWalletRisk);
router.get('/:address/connected', getConnectedWallets);

export default router;
