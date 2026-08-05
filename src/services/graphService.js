import apiClient from './apiClient';

export const graphService = {
  getTopology: async () => {
    return apiClient.get('/graph/topology');
  },
  getShortestPath: async (sourceWallet, targetWallet) => {
    return apiClient.post('/graph/shortest-path', { sourceWallet, targetWallet });
  },
  getNodeDetails: async (wallet) => {
    return apiClient.get(`/graph/node/${wallet}`);
  },
  getHeatmapData: async () => {
    return apiClient.get('/graph/heatmap');
  }
};

export default graphService;
