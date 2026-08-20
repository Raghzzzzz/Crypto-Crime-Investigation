import apiClient from './apiClient';

export const graphService = {
  getTopology: async (scenario = 'lazarus') => {
    return apiClient.get('/graph/topology', { params: { scenario } });
  },
  getShortestPath: async (sourceWallet, targetWallet) => {
    return apiClient.post('/graph/shortest-path', { sourceWallet, targetWallet });
  },
  getNodeDetails: async (wallet) => {
    return apiClient.get(`/graph/node/${wallet}`);
  },
  getHeatmapData: async (scenario = 'lazarus') => {
    return apiClient.get('/graph/heatmap', { params: { scenario } });
  }
};

export default graphService;
