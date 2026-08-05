import { auditLogs } from '../data/mockData.js';

export const getAuditLogs = (req, res) => {
  res.json({
    success: true,
    data: auditLogs || [
      { id: 'LOG-9921', user: 'Agent Sarah Connor (FIU-04)', action: 'CASE_FILE_EXPORT', resource: 'CASE-2026-8821', ip: '192.168.1.104', timestamp: '2026-07-23 14:15 UTC', status: 'SUCCESS' },
      { id: 'LOG-9920', user: 'Det. Marcus Vance (Cyber-Dep)', action: 'DASHBOARD_QUERY', resource: '0x71C7...976F', ip: '192.168.1.112', timestamp: '2026-07-23 13:50 UTC', status: 'SUCCESS' },
      { id: 'LOG-9919', user: 'SYSTEM_AUTOPILOT_BOT', action: 'OFFICIAL_OFAC_SYNC', resource: 'OFAC_SDN_LIST_V4', ip: '127.0.0.1', timestamp: '2026-07-23 12:00 UTC', status: 'SUCCESS' }
    ]
  });
};

export const getAuditLogById = (req, res) => {
  const { id } = req.params;
  const log = auditLogs?.find(l => l.id === id);
  if (!log) return res.status(404).json({ success: false, message: 'Audit log entry not found' });
  res.json({ success: true, data: log });
};
