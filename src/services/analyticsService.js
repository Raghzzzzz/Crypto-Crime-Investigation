import apiClient from './apiClient';

export const analyticsService = {
  getOverview: async () => {
    return apiClient.get('/analytics/overview');
  },
  getLeaderboard: async () => {
    return apiClient.get('/analytics/leaderboard');
  },
  getPerformance: async () => {
    return apiClient.get('/analytics/performance');
  }
};

export default analyticsService;
