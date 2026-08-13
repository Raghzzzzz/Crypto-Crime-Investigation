import express from 'express';
import { 
  getInvestigators, 
  getProfile, 
  getActivity, 
  createInvestigator, 
  updateInvestigator, 
  toggleInvestigatorStatus,
  assignInvestigatorRole,
  adminResetPassword,
  deleteInvestigator,
  getSessions,
  revokeSession
} from '../controllers/investigatorController.js';
import { authenticateToken, requireAuth, requirePermission, authorizeRoles } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';

const router = express.Router();

// Public/Authenticated Profile & Activity
router.get('/profile', authenticateToken, getProfile);
router.get('/activity', authenticateToken, getActivity);

// Administrator User Management Endpoints
router.get('/', authenticateToken, getInvestigators);
router.post('/', authenticateToken, createInvestigator);
router.put('/:id', authenticateToken, updateInvestigator);
router.patch('/:id/status', authenticateToken, toggleInvestigatorStatus);
router.patch('/:id/role', authenticateToken, assignInvestigatorRole);
router.post('/:id/reset-password', authenticateToken, adminResetPassword);
router.delete('/:id', authenticateToken, deleteInvestigator);

// Session Control Endpoints
router.get('/sessions/active', authenticateToken, getSessions);
router.delete('/sessions/:sessionId', authenticateToken, revokeSession);

export default router;
