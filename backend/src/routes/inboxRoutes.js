import express from 'express';
import {
  getInbox,
  getUnreadCount,
  acceptInvitation,
  declineInvitation,
  markAsRead,
  markAllAsRead,
  sendInvitation
} from '../controllers/inboxController.js';
import { authenticateToken, requireAuth, investigativeAccessGuard } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked from case inboxes

router.get('/', getInbox);
router.get('/unread-count', getUnreadCount);
router.post('/:id/accept', acceptInvitation);
router.post('/:id/decline', declineInvitation);
router.patch('/:id/read', markAsRead);
router.patch('/mark-all-read', markAllAsRead);
router.post('/invite', sendInvitation);

export default router;
