import apiClient from './apiClient';

export const evidenceService = {
  getEvidenceList: async () => {
    return apiClient.get('/evidence');
  },
  getEvidenceById: async (id) => {
    return apiClient.get(`/evidence/${id}`);
  },
  uploadEvidence: async (evidenceData) => {
    return apiClient.post('/evidence/upload', evidenceData);
  },
  deleteEvidence: async (id) => {
    return apiClient.delete(`/evidence/${id}`);
  },
  reviewEvidence: async (id, reviewData) => {
    return apiClient.patch(`/evidence/${id}/review`, reviewData);
  }
};

export default evidenceService;
