import apiClient from './apiClient';

export const settingsService = {
  getSettings: async () => {
    return apiClient.get('/settings');
  },
  updateSettings: async (settingsData) => {
    return apiClient.put('/settings', settingsData);
  },
  updateTheme: async (theme) => {
    return apiClient.post('/settings/theme', { theme });
  },
  updateSecurity: async (twoFactor) => {
    return apiClient.post('/settings/security', { twoFactor });
  },
  updateSession: async (sessionData) => {
    return apiClient.post('/settings/session', sessionData);
  }
};

export default settingsService;
