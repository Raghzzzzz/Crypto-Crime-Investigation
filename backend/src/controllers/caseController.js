import dbService from '../services/dbService.js';
import auditService from '../services/auditService.js';
import evidenceService from '../services/evidenceService.js';
import websocketService from '../services/websocketService.js';
import { successResponse, paginatedResponse, errorResponse } from '../utils/apiResponse.js';

export const getCases = async (req, res) => {
  try {
    const { page = 1, limit = 50, status = '', priority = '' } = req.query;

    const userRole = req.user ? req.user.role : '';
    const userName = req.user ? req.user.name : '';
    const userEmail = req.user ? req.user.email : '';

    // Use role-aware query: Junior Investigators only see their assigned cases;
    // Senior Investigators and Analysts see all cases.
    const { cases, total } = await dbService.getCasesByRole({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
      priority,
      userRole,
      userName,
      userEmail
    });

    // Populate linked evidence exhibits count / list for each case
    const allEvidence = await dbService.getEvidence();
    const casesWithEvidence = cases.map(c => {
      const linkedEvidence = allEvidence.filter(e => e.caseId === c.id || e.caseId === c.caseNumber);
      return {
        ...c,
        evidence: linkedEvidence,
        evidenceCount: linkedEvidence.length
      };
    });

    return paginatedResponse(res, casesWithEvidence, total, page, limit, 'Forensic cases retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_CASES');
  }
};

export const createCase = async (req, res) => {
  try {
    const { title, targetAddress, riskLevel, description, illicitVolumeUSD, assignedInvestigators, evidenceFiles } = req.body;
    if (!title || !targetAddress) {
      return errorResponse(res, 'Title and Target Address are required.', 400, 'ERR_INVALID_CASE');
    }

    const creatorName = req.user ? req.user.name : 'Senior Investigator M. Ross';
    const creatorRole = req.user ? req.user.role : 'SENIOR_INVESTIGATOR';

    const newCase = await dbService.createCase({
      title,
      targetAddress,
      riskLevel: riskLevel || 'HIGH',
      description: description || 'Blockchain money laundering investigation.',
      assignedAgent: creatorName,
      createdBy: creatorName,
      createdByRole: creatorRole,
      illicitVolumeUSD: illicitVolumeUSD || 485000,
      // Store array of assigned investigators for cross-role access
      assignedInvestigators: assignedInvestigators || []
    });

    await auditService.log({
      agentName: creatorName,
      agentRole: creatorRole,
      action: `CASE_CREATED: Docket ${newCase.caseNumber} (${title})`,
      resourceId: newCase.id,
      ipAddress: req.ip
    });

    // Handle initial evidence attachments if present
    const attachedEvidence = [];
    if (evidenceFiles && Array.isArray(evidenceFiles) && evidenceFiles.length > 0) {
      try {
        for (const fileItem of evidenceFiles) {
          const evidenceExhibit = await evidenceService.ingestEvidence({
            caseId: newCase.id,
            fileName: fileItem.fileName || fileItem.name || fileItem.originalFilename || 'unnamed_evidence',
            fileContent: fileItem.fileContent || fileItem.base64 || '',
            fileSize: fileItem.fileSize || fileItem.size || '1.2 MB',
            mimeType: fileItem.mimeType || fileItem.type || 'application/octet-stream',
            uploadedBy: creatorName,
            uploaderRole: creatorRole,
            ipAddress: req.ip,
            auditAction: `Initial Evidence Uploaded During Case Creation: Exhibit for Docket ${newCase.caseNumber} (${fileItem.fileName || fileItem.name})`,
            custodyNotes: `Initial evidence file attached during case docket filing (${newCase.caseNumber}).`
          });
          attachedEvidence.push(evidenceExhibit);
          websocketService.broadcastEvidenceUpload(evidenceExhibit);
        }

        // Dedicated immutable audit log for initial evidence batch
        await auditService.log({
          agentName: creatorName,
          agentRole: creatorRole,
          action: `Initial Evidence Uploaded During Case Creation: ${attachedEvidence.length} exhibit(s) attached to Case ${newCase.caseNumber}`,
          resourceId: newCase.id,
          ipAddress: req.ip
        });
      } catch (evidenceErr) {
        // Rollback: delete the created case and any partially ingested exhibits
        console.error('Evidence intake error during case creation, rolling back:', evidenceErr.message);
        await dbService.softDeleteCase(newCase.id);
        for (const ev of attachedEvidence) {
          await dbService.softDeleteEvidence(ev.id);
        }
        return errorResponse(res, `Initial evidence ingestion failed: ${evidenceErr.message}. Case creation rolled back.`, 500, 'ERR_EVIDENCE_INGESTION_FAILED');
      }
    }

    newCase.evidence = attachedEvidence;
    newCase.evidenceCount = attachedEvidence.length;

    websocketService.broadcastCaseUpdate({ event: 'case:created', case: newCase });
    return successResponse(res, newCase, 'Case docket and initial evidence registered successfully', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_CREATE_CASE');
  }
};

export const updateCaseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedAgent, assignedInvestigators } = req.body;

    const updateData = { updatedAt: new Date().toISOString() };
    if (status) updateData.status = status;
    if (assignedAgent !== undefined) updateData.assignedAgent = assignedAgent;
    if (assignedInvestigators !== undefined) updateData.assignedInvestigators = assignedInvestigators;

    const updated = await dbService.updateCase(id, updateData);
    if (!updated) {
      return errorResponse(res, 'Case not found.', 404, 'ERR_CASE_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Investigator',
      agentRole: req.user ? req.user.role : 'SENIOR_INVESTIGATOR',
      action: `CASE_UPDATED: Docket ${updated.caseNumber} status set to ${status || '(no change)'}`,
      resourceId: updated.id
    });

    websocketService.broadcastCaseUpdate({ event: 'case:updated', case: updated });
    return successResponse(res, updated, 'Case status updated');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_UPDATE_CASE');
  }
};

export const deleteCase = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await dbService.softDeleteCase(id);
    if (!deleted) {
      return errorResponse(res, 'Case not found.', 404, 'ERR_CASE_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Investigator',
      agentRole: req.user ? req.user.role : 'SENIOR_INVESTIGATOR',
      action: `CASE_ARCHIVED: Docket ${id} archived`,
      resourceId: id
    });

    websocketService.broadcastCaseUpdate({ event: 'case:deleted', caseId: id });
    return successResponse(res, { id }, 'Case archived successfully');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DELETE_CASE');
  }
};

export default {
  getCases,
  createCase,
  updateCaseStatus,
  deleteCase
};
