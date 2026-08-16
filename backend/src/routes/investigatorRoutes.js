import express from 'express';
import {
  getInvestigators,
  createInvestigator,
  getNextIdentifiers,
  updateInvestigator,
  toggleUserStatus,
  assignUserRole,
  adminResetPassword,
  deleteInvestigator,
  getActiveSessions,
  revokeSession
} from '../controllers/investigatorController.js';
import { authenticateToken, requireAuth, authorize } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);

router.get('/next-id', authorize(PERMISSIONS.USER_MANAGEMENT), getNextIdentifiers);
router.get('/', authorize(PERMISSIONS.USER_MANAGEMENT), getInvestigators);
router.post('/', authorize(PERMISSIONS.USER_MANAGEMENT), createInvestigator);
router.put('/:id', authorize(PERMISSIONS.USER_MANAGEMENT), updateInvestigator);
router.patch('/:id/status', authorize(PERMISSIONS.USER_MANAGEMENT), toggleUserStatus);
router.patch('/:id/role', authorize(PERMISSIONS.ROLE_MANAGEMENT), assignUserRole);
router.post('/:id/reset-password', authorize(PERMISSIONS.USER_MANAGEMENT), adminResetPassword);
router.delete('/:id', authorize(PERMISSIONS.USER_MANAGEMENT), deleteInvestigator);

router.get('/sessions/active', authorize(PERMISSIONS.ACCESS_CONTROL), getActiveSessions);
router.delete('/sessions/:id', authorize(PERMISSIONS.ACCESS_CONTROL), revokeSession);

export default router;
