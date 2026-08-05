import apiClient from './apiClient';

export const aiDetectionService = {
  getMetrics: async () => {
    return apiClient.get('/ai/metrics');
  },
  getConfusionMatrix: async () => {
    return apiClient.get('/ai/confusion-matrix');
  },
  getROCCurve: async () => {
    return apiClient.get('/ai/roc');
  },
  getSHAPValues: async () => {
    return apiClient.get('/ai/shap');
  },
  getGraphSAGEConfig: async () => {
    return apiClient.get('/ai/graphsage');
  }
};

export default aiDetectionService;
