import auditService from '../services/auditService.js';
import { paginatedResponse, successResponse, errorResponse } from '../utils/apiResponse.js';

export const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, role = '', status = '', search = '' } = req.query;
    const { logs, total } = await auditService.getLogs({ page, limit, role, status, search });
    return paginatedResponse(res, logs, total, page, limit, 'Audit logs retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_AUDIT_LOGS');
  }
};

export const getAuditStats = async (req, res) => {
  try {
    const stats = await auditService.getAuditStats();
    return successResponse(res, stats, 'Audit compliance statistics retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_AUDIT_STATS');
  }
};

export default {
  getAuditLogs,
  getAuditStats
};
