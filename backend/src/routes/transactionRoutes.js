import express from 'express';
import { getTransactionByHash, decodeTransactionPayload } from '../controllers/transactionController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

router.get('/:hash', authorize(PERMISSIONS.TRANSACTION_EXPLORER), getTransactionByHash);
router.get('/:hash/decode', authorize(PERMISSIONS.TRANSACTION_EXPLORER), decodeTransactionPayload);

export default router;
