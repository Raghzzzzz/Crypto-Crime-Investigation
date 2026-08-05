import apiClient from './apiClient';

export const dashboardService = {
  getStats: async () => {
    return apiClient.get('/dashboard/stats');
  },
  getBriefing: async () => {
    return apiClient.get('/dashboard/briefing');
  }
};

export default dashboardService;
