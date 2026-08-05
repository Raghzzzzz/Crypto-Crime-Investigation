import apiClient from './apiClient';

export const transactionService = {
  getTransaction: async (hash) => {
    return apiClient.get(`/transaction/${hash}`);
  },
  traceTransaction: async (hash) => {
    return apiClient.post('/transaction/trace', { hash });
  },
  getLatestTransactions: async () => {
    return apiClient.get('/transaction/latest');
  }
};

export default transactionService;
