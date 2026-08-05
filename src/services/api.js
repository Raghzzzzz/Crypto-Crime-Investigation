import apiClient from './apiClient';
import { topStats, graphNodesData, topRiskWallets } from '../data/mockData';

export { apiClient };

export const fetchDashboardData = async () => {
  try {
    const res = await apiClient.get('/dashboard/stats');
    if (res && res.data) return res.data;
  } catch (err) {
    console.warn('Backend offline, using fallback data');
  }
  return {
    stats: topStats,
    nodes: graphNodesData,
    topWallets: topRiskWallets
  };
};

export const fetchNodeStatus = async () => {
  try {
    const res = await apiClient.get('/network');
    if (res && res.data) return res.data;
  } catch (err) {
    console.warn('Backend network API offline, using fallback');
  }
  return [
    { chain: 'Ethereum', status: 'HEALTHY', ping: '14ms' },
    { chain: 'Bitcoin', status: 'HEALTHY', ping: '22ms' },
    { chain: 'Solana', status: 'HEALTHY', ping: '18ms' },
    { chain: 'Polygon', status: 'HEALTHY', ping: '12ms' }
  ];
};
