import apiClient from './apiClient';

export { apiClient };

export const fetchDashboardData = async () => {
  const res = await apiClient.get('/dashboard/stats');
  return res?.data || res;
};

export const fetchNodeStatus = async () => {
  const res = await apiClient.get('/network/nodes');
  return res?.data || res;
};

export default {
  apiClient,
  fetchDashboardData,
  fetchNodeStatus
};
