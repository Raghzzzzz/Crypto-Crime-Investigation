import apiClient from './apiClient';

export const riskService = {
  getRiskScore: async (wallet) => {
    return apiClient.get(`/risk/${wallet}`);
  },
  getRiskFactors: async (wallet) => {
    return apiClient.get(`/risk/factors/${wallet}`);
  },
  getFeatureImportance: async (wallet) => {
    return apiClient.get(`/risk/features/${wallet}`);
  }
};

export default riskService;
