import dbService from '../services/dbService.js';
import websocketService from '../services/websocketService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

/**
 * SentinelTrace AI - Investigation Inbox Controller
 */

export const getInbox = async (req, res) => {
  try {
    const { type = '', status = '', unreadOnly = 'false', page = 1, limit = 50 } = req.query;
    const { items, total, unreadCount } = await dbService.getInbox({
      user: req.user,
      type,
      status,
      unreadOnly: unreadOnly === 'true',
      page: parseInt(page, 10),
      limit: parseInt(limit, 10)
    });

    return successResponse(res, {
      items,
      total,
      unreadCount
    }, 'Investigation inbox retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_INBOX');
  }
};

export const getUnreadCount = async (req, res) => {
  try {
    const count = await dbService.getUnreadInboxCount(req.user);
    return successResponse(res, { unreadCount: count }, 'Unread count retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_UNREAD_COUNT');
  }
};

export const acceptInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await dbService.acceptCaseInvitation(id, req.user);
    
    // Broadcast real-time updates
    websocketService.broadcastInboxUpdate(result.inboxItem);
    if (result.case) {
      websocketService.broadcastCaseUpdate({ event: 'case:updated', case: result.case });
      websocketService.broadcastTeamUpdate({ caseId: result.case.id, user: req.user, action: 'JOINED' });
    }

    return successResponse(res, result, 'Case invitation accepted. Access granted to case docket.');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_ACCEPT_INVITATION');
  }
};

export const declineInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await dbService.declineCaseInvitation(id, req.user);

    websocketService.broadcastInboxUpdate(result.inboxItem);
    if (result.case) {
      websocketService.broadcastCaseUpdate({ event: 'case:updated', case: result.case });
    }

    return successResponse(res, result, 'Case invitation declined.');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DECLINE_INVITATION');
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await dbService.updateInboxItem(id, { read: true });
    if (!item) return errorResponse(res, 'Notification not found.', 404, 'ERR_NOT_FOUND');
    return successResponse(res, item, 'Notification marked as read');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_MARK_READ');
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    const count = await dbService.markAllInboxRead(req.user);
    return successResponse(res, { markedCount: count }, 'All notifications marked as read');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_MARK_ALL_READ');
  }
};

export const sendInvitation = async (req, res) => {
  try {
    const { caseId, targetEmail, recipientEmail, targetRole, role, message, priority } = req.body;
    const finalEmail = targetEmail || recipientEmail;
    if (!caseId || !finalEmail) {
      return errorResponse(res, 'Case ID and Target Email are required.', 400, 'ERR_INVALID_INVITATION');
    }

    const result = await dbService.inviteToCase(caseId, req.user, {
      targetEmail: finalEmail,
      targetRole: targetRole || role || 'JUNIOR_INVESTIGATOR',
      message,
      priority: priority || 'HIGH'
    });

    websocketService.broadcastInboxItem(result.inboxItem);
    websocketService.broadcastTimelineEvent({ caseId, event: 'INVITATION_SENT' });

    return successResponse(res, result, 'Case invitation dispatched successfully', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_SEND_INVITATION');
  }
};

export default {
  getInbox,
  getUnreadCount,
  acceptInvitation,
  declineInvitation,
  markAsRead,
  markAllAsRead,
  sendInvitation
};
