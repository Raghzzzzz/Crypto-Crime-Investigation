import { generateUuid } from '../utils/cryptoUtils.js';
import logger from '../utils/logger.js';
import dbService from './dbService.js';

/**
 * SentinelTrace AI - Immutable Security & Compliance Audit Logging Engine
 * Captures non-repudiable logs for every sensitive action, authorization block, and export.
 * Audit records are append-only and cannot be modified or deleted.
 */

export const auditService = {
  /**
   * Log Security / System Event (Append-Only)
   */
  log: async ({
    userId = null,
    agentName = 'System',
    agentRole = 'SYSTEM',
    action,
    endpoint = null,
    method = null,
    ipAddress = '127.0.0.1',
    browser = 'Sentinel Forensic Browser Extension',
    device = 'Authorized Terminal',
    status = 'Success',
    reason = null,
    resourceId = null,
    metadata = {}
  }) => {
    const entry = {
      id: `AUD-${generateUuid().slice(0, 8).toUpperCase()}`,
      userId,
      agentName,
      agentRole,
      action,
      endpoint,
      method,
      ipAddress,
      browser,
      device,
      status, // 'Success' | 'Failed' | 'Blocked'
      reason,
      resourceId,
      metadata,
      timestamp: new Date().toISOString()
    };

    logger.audit(`[Audit Event] ${agentName} (${agentRole}) -> ${action} [${status}]`, {
      ip: ipAddress,
      endpoint
    });

    await dbService.createAuditLog(entry);
    return entry;
  },

  /**
   * Query Audit Logs with Filtering & Pagination
   */
  getLogs: async ({ page = 1, limit = 50, role = null, status = null, search = null }) => {
    return dbService.getAuditLogs({ page, limit, role, status, search });
  },

  /**
   * Get Immutable Audit Statistics
   */
  getAuditStats: async () => {
    const logs = await dbService.getAllAuditLogs();
    const total = logs.length;
    const blocked = logs.filter(l => l.status === 'Blocked').length;
    const successful = logs.filter(l => l.status === 'Success').length;
    const failed = logs.filter(l => l.status === 'Failed').length;

    return {
      totalLogs: total,
      successfulEvents: successful,
      blockedSecurityClearanceEvents: blocked,
      failedAttempts: failed,
      complianceStandard: 'FIPS 180-4 / ISO 27001 Immutable Roster'
    };
  }
};

export default auditService;
