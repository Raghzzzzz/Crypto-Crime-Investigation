import apiClient from './apiClient';

export const investigatorService = {
  getProfile: async () => {
    return apiClient.get('/investigator/profile');
  },
  getActivity: async () => {
    return apiClient.get('/investigator/activity');
  }
};

export default investigatorService;
