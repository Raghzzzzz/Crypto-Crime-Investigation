import express from 'express';
import { getCases, createCase, updateCaseStatus, deleteCase } from '../controllers/caseController.js';
import {
  getCaseTeam,
  addTeamMember,
  removeTeamMember,
  transferOwnership,
  getCaseTimeline,
  getCaseDiscussions,
  addCaseDiscussion,
  updateCaseDiscussion,
  deleteCaseDiscussion
} from '../controllers/caseCollaborationController.js';
import { authenticateToken, requireAuth, authorize, investigativeAccessGuard } from '../middleware/authMiddleware.js';
import { PERMISSIONS } from '../config/rbacConfig.js';
import { validateRequest, schemas } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAuth);
router.use(investigativeAccessGuard); // Zero Trust: Admins strictly blocked

// Base Case Endpoints
router.get('/', authorize(PERMISSIONS.CASES_VIEW), getCases);
router.post('/', authorize(PERMISSIONS.CASES_CREATE), validateRequest({ bodySchema: schemas.createCase }), createCase);
router.put('/:id', authorize(PERMISSIONS.CASES_EDIT), updateCaseStatus);
router.delete('/:id', authorize(PERMISSIONS.CASES_CLOSE), deleteCase);

// Team Management Endpoints
router.get('/:id/team', authorize(PERMISSIONS.CASES_VIEW), getCaseTeam);
router.post('/:id/team/add', authorize(PERMISSIONS.CASES_EDIT), addTeamMember);
router.delete('/:id/team/:memberId', authorize(PERMISSIONS.CASES_EDIT), removeTeamMember);
router.post('/:id/team/transfer-ownership', authorize(PERMISSIONS.CASES_EDIT), transferOwnership);

// Timeline Endpoints
router.get('/:id/timeline', authorize(PERMISSIONS.CASES_VIEW), getCaseTimeline);

// Case Discussion Endpoints
router.get('/:id/discussions', authorize(PERMISSIONS.CASES_VIEW), getCaseDiscussions);
router.post('/:id/discussions', authorize(PERMISSIONS.CASES_VIEW), addCaseDiscussion);
router.put('/:id/discussions/:messageId', authorize(PERMISSIONS.CASES_VIEW), updateCaseDiscussion);
router.delete('/:id/discussions/:messageId', authorize(PERMISSIONS.CASES_VIEW), deleteCaseDiscussion);

export default router;
