import apiClient from './apiClient';

export const caseService = {
  getCases: async () => {
    return apiClient.get('/cases');
  },
  getCaseById: async (id) => {
    return apiClient.get(`/cases/${id}`);
  },
  createCase: async (caseData) => {
    return apiClient.post('/cases', caseData);
  },
  updateCase: async (id, caseData) => {
    return apiClient.put(`/cases/${id}`, caseData);
  },
  deleteCase: async (id) => {
    return apiClient.delete(`/cases/${id}`);
  }
};

export default caseService;
