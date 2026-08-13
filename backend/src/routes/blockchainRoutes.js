import express from 'express';
import { 
  getLatestBlocks, 
  getBlockDetails, 
  getGasOracle, 
  getChainHealth 
} from '../controllers/blockchainController.js';
import { authenticateToken, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(investigativeAccessGuard);

router.get('/blocks', getLatestBlocks);
router.get('/blocks/:height', getBlockDetails);
router.get('/gas', getGasOracle);
router.get('/health', getChainHealth);

export default router;
