import apiClient from './apiClient';

export const auditService = {
  getAuditLogs: async () => {
    return apiClient.get('/audit');
  },
  getAuditLogById: async (id) => {
    return apiClient.get(`/audit/${id}`);
  }
};

export default auditService;
