import apiClient from './apiClient';

export const reportService = {
  getReports: async () => {
    return apiClient.get('/reports');
  },
  getReportById: async (id) => {
    return apiClient.get(`/reports/${id}`);
  },
  generateReport: async (reportData) => {
    return apiClient.post('/reports/generate', reportData);
  },
  exportReport: async (id, format) => {
    return apiClient.post('/reports/export', { id, format });
  }
};

export default reportService;
