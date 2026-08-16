import dbService from '../services/dbService.js';
import websocketService from '../services/websocketService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

/**
 * SentinelTrace AI - Case Collaboration Controller
 * Handles Team Management, Case Timeline, and Case Discussions.
 */

// --- Team Management ---
export const getCaseTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const caseItem = (dbService.data.cases || []).find(c => c.id === id || c.caseNumber === id);
    if (!caseItem) return errorResponse(res, 'Case not found.', 404, 'ERR_CASE_NOT_FOUND');

    const lead = caseItem.leadInvestigator || {
      name: caseItem.assignedAgent || caseItem.createdBy || 'Senior Investigator',
      role: 'SENIOR_INVESTIGATOR',
      status: 'ACTIVE'
    };
    const coInvestigators = caseItem.coInvestigators || [];
    const assignedAnalysts = caseItem.assignedAnalysts || [];

    return successResponse(res, {
      leadInvestigator: lead,
      coInvestigators,
      assignedAnalysts,
      allMembers: [lead, ...coInvestigators, ...assignedAnalysts]
    }, 'Case taskforce team retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_TEAM');
  }
};

export const addTeamMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, avatar } = req.body;
    if (!name) return errorResponse(res, 'Member name is required.', 400, 'ERR_INVALID_MEMBER');

    const updatedCase = await dbService.addTeamMember(id, req.user, { name, email, role, avatar });
    websocketService.broadcastTeamUpdate({ caseId: id, member: { name, role }, action: 'ADDED' });
    websocketService.broadcastCaseUpdate({ event: 'case:updated', case: updatedCase });

    return successResponse(res, updatedCase, 'Team member added directly to case docket');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_ADD_MEMBER');
  }
};

export const removeTeamMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const updatedCase = await dbService.removeTeamMember(id, req.user, memberId);
    websocketService.broadcastTeamUpdate({ caseId: id, memberId, action: 'REMOVED' });
    websocketService.broadcastCaseUpdate({ event: 'case:updated', case: updatedCase });

    return successResponse(res, updatedCase, 'Team member removed from case docket');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_REMOVE_MEMBER');
  }
};

export const transferOwnership = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, avatar } = req.body;
    if (!name) return errorResponse(res, 'New lead investigator name is required.', 400, 'ERR_INVALID_LEAD');

    const updatedCase = await dbService.transferCaseOwnership(id, req.user, { name, email, avatar });
    websocketService.broadcastTeamUpdate({ caseId: id, action: 'OWNERSHIP_TRANSFERRED' });
    websocketService.broadcastCaseUpdate({ event: 'case:updated', case: updatedCase });

    return successResponse(res, updatedCase, 'Case ownership successfully transferred to new lead investigator');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_TRANSFER_OWNERSHIP');
  }
};

// --- Timeline ---
export const getCaseTimeline = async (req, res) => {
  try {
    const { id } = req.params;
    const timeline = await dbService.getCaseTimeline(id);
    return successResponse(res, timeline, 'Case timeline events retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_TIMELINE');
  }
};

// --- Discussions ---
export const getCaseDiscussions = async (req, res) => {
  try {
    const { id } = req.params;
    const discussions = await dbService.getCaseDiscussions(id);
    return successResponse(res, discussions, 'Case discussion thread retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_DISCUSSIONS');
  }
};

export const addCaseDiscussion = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, parentId, attachments, mentions } = req.body;
    if (!content || !content.trim()) {
      return errorResponse(res, 'Discussion comment content cannot be empty.', 400, 'ERR_EMPTY_COMMENT');
    }

    const comment = await dbService.addCaseDiscussion(id, req.user, {
      content: content.trim(),
      parentId: parentId || null,
      attachments: attachments || [],
      mentions: mentions || []
    });

    websocketService.broadcastDiscussionMessage({ caseId: id, comment });
    websocketService.broadcastTimelineEvent({ caseId: id, event: 'COMMENT_ADDED' });

    return successResponse(res, comment, 'Discussion message posted', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_POST_DISCUSSION');
  }
};

export const updateCaseDiscussion = async (req, res) => {
  try {
    const { id, messageId } = req.params;
    const { content } = req.body;
    if (!content || !content.trim()) {
      return errorResponse(res, 'Updated content cannot be empty.', 400, 'ERR_EMPTY_CONTENT');
    }

    const updated = await dbService.updateCaseDiscussion(id, messageId, req.user, content.trim());
    return successResponse(res, updated, 'Discussion message updated');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_UPDATE_DISCUSSION');
  }
};

export const deleteCaseDiscussion = async (req, res) => {
  try {
    const { id, messageId } = req.params;
    await dbService.deleteCaseDiscussion(id, messageId, req.user);
    return successResponse(res, { messageId }, 'Discussion message deleted');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DELETE_DISCUSSION');
  }
};

export default {
  getCaseTeam,
  addTeamMember,
  removeTeamMember,
  transferOwnership,
  getCaseTimeline,
  getCaseDiscussions,
  addCaseDiscussion,
  updateCaseDiscussion,
  deleteCaseDiscussion
};
