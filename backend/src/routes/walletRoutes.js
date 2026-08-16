import express from 'express';
import { getWalletByAddress, getWalletHistory } from '../controllers/walletController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get('/:address', authorize(PERMISSIONS.WALLET_INVESTIGATION), getWalletByAddress);
router.get('/:address/history', authorize(PERMISSIONS.WALLET_INVESTIGATION), getWalletHistory);

export default router;
