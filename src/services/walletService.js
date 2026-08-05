import apiClient from './apiClient';

export const walletService = {
  getWallet: async (address) => {
    return apiClient.get(`/wallet/${address}`);
  },
  getWalletHistory: async (address) => {
    return apiClient.get(`/wallet/${address}/history`);
  },
  getWalletRisk: async (address) => {
    return apiClient.get(`/wallet/${address}/risk`);
  },
  getConnectedWallets: async (address) => {
    return apiClient.get(`/wallet/${address}/connected`);
  }
};

export default walletService;
