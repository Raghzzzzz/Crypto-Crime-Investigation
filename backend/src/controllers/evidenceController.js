import dbService from '../services/dbService.js';
import evidenceService from '../services/evidenceService.js';
import websocketService from '../services/websocketService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getEvidence = async (req, res) => {
  try {
    const { caseId } = req.query;
    const items = await dbService.getEvidence({ caseId });
    return successResponse(res, items, 'Evidence exhibits retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_EVIDENCE');
  }
};

export const createEvidence = async (req, res) => {
  try {
    let { caseId, fileName, fileContent, fileSize } = req.body;
    let filePath = null;

    // Handle Multipart file upload if present
    if (req.file) {
      fileName = fileName || req.file.originalname;
      filePath = req.file.path;
      fileSize = `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`;
    }

    if (!caseId || !fileName) {
      return errorResponse(res, 'Case ID and File Name are required.', 400, 'ERR_INVALID_EVIDENCE');
    }

    const uploadedBy = req.user ? req.user.name : 'Investigator';
    const uploaderRole = req.user ? req.user.role : 'SENIOR_INVESTIGATOR';

    const evidence = await evidenceService.ingestEvidence({
      caseId,
      fileName,
      fileContent,
      filePath,
      fileSize,
      uploadedBy,
      uploaderRole,
      ipAddress: req.ip
    });

    websocketService.broadcastEvidenceUpload(evidence);
    return successResponse(res, evidence, 'Evidence exhibit ingested and cryptographically hashed with SHA-256', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_CREATE_EVIDENCE');
  }
};

export const verifyEvidenceIntegrity = async (req, res) => {
  try {
    const { id } = req.params;
    const { testContent } = req.body;
    const testFilePath = req.file ? req.file.path : null;
    const result = await evidenceService.verifyIntegrity(id, testContent, testFilePath);
    return successResponse(res, result, 'Integrity verification completed');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_VERIFY_EVIDENCE');
  }
};

export const applyLegalHold = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await evidenceService.applyLegalHold(id, req.user || { name: 'Investigator', role: 'SENIOR_INVESTIGATOR' });
    return successResponse(res, result, 'Legal hold notice enforced');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_LEGAL_HOLD');
  }
};

export const getCustodyHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const history = await evidenceService.getCustodyHistory(id);
    return successResponse(res, history, 'Chain of custody history retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_CUSTODY_HISTORY');
  }
};

export const reviewEvidence = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comments } = req.body;
    if (!status || !['VERIFIED', 'REJECTED', 'NEEDS_REVISION'].includes(status)) {
      return errorResponse(res, "Status must be 'VERIFIED', 'REJECTED', or 'NEEDS_REVISION'.", 400, 'ERR_INVALID_STATUS');
    }

    const reviewer = req.user || { name: 'Senior Investigator M. Ross', role: 'SENIOR_INVESTIGATOR' };
    const reviewed = await dbService.reviewEvidence(id, reviewer, { status, comments });

    websocketService.broadcastEvidenceReview(reviewed);
    return successResponse(res, reviewed, `Evidence exhibit review recorded with status '${status}'`);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_REVIEW_EVIDENCE');
  }
};

export default {
  getEvidence,
  createEvidence,
  verifyEvidenceIntegrity,
  applyLegalHold,
  getCustodyHistory,
  reviewEvidence
};
