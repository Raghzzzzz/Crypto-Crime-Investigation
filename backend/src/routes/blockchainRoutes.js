import express from 'express';
import { getLiveBlocks, getSupportedChains, getVerifiedContracts } from '../controllers/blockchainController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get('/blocks', authorize(PERMISSIONS.BLOCKCHAIN_EXPLORER), getLiveBlocks);
router.get('/chains', authorize(PERMISSIONS.BLOCKCHAIN_EXPLORER), getSupportedChains);
router.get('/contracts', authorize(PERMISSIONS.BLOCKCHAIN_EXPLORER), getVerifiedContracts);

export default router;
