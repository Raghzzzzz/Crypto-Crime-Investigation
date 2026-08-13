import dbService from '../services/dbService.js';
import { auditLogs as defaultAuditLogs } from '../data/mockData.js';

export const getAuditLogs = async (req, res) => {
  const dynamicLogs = await dbService.getAuditLogs();
  
  // Format dynamic logs for table consumption
  const formattedDynamic = dynamicLogs.map(l => ({
    id: l.id,
    user: `${l.agentName} (${l.agentRole})`,
    action: l.action,
    resource: l.browser || 'Encrypted Terminal',
    ip: l.ipAddress || '192.168.10.42',
    timestamp: `${l.date} ${l.time}`,
    status: l.status ? l.status.toUpperCase() : 'SUCCESS'
  }));

  const merged = [...formattedDynamic, ...(defaultAuditLogs || [])];
  res.json({
    success: true,
    data: merged
  });
};

export const getAuditLogById = async (req, res) => {
  const { id } = req.params;
  const dynamicLogs = await dbService.getAuditLogs();
  const found = dynamicLogs.find(l => l.id === id) || defaultAuditLogs?.find(l => l.id === id);
  if (!found) return res.status(404).json({ success: false, message: 'Audit log entry not found' });
  res.json({ success: true, data: found });
};
