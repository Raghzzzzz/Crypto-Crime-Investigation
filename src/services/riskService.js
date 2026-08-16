import apiClient from './apiClient';

export const riskService = {
  getRiskScore: async (wallet) => {
    const cleanWallet = encodeURIComponent(String(wallet || '').trim());
    return apiClient.get(`/risk/score/${cleanWallet}`);
  },
  getRiskFactors: async (wallet) => {
    const cleanWallet = encodeURIComponent(String(wallet || '').trim());
    return apiClient.get(`/risk/factors/${cleanWallet}`);
  },
  getFeatureImportance: async (wallet) => {
    const cleanWallet = encodeURIComponent(String(wallet || '').trim());
    return apiClient.get(`/risk/features/${cleanWallet}`);
  },
  getRiskDistribution: async () => {
    return apiClient.get('/risk/distribution');
  }
};

export default riskService;
