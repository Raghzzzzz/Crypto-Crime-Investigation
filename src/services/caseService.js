import apiClient from './apiClient';

export const caseService = {
  getCases: async (params = {}) => {
    return apiClient.get('/cases', { params });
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
  },

  // Team Management
  getCaseTeam: async (caseId) => {
    return apiClient.get(`/cases/${caseId}/team`);
  },
  addTeamMember: async (caseId, memberData) => {
    return apiClient.post(`/cases/${caseId}/team/add`, memberData);
  },
  removeTeamMember: async (caseId, memberId) => {
    return apiClient.delete(`/cases/${caseId}/team/${memberId}`);
  },
  transferOwnership: async (caseId, newLeadData) => {
    return apiClient.post(`/cases/${caseId}/team/transfer-ownership`, newLeadData);
  },

  // Timeline
  getCaseTimeline: async (caseId) => {
    return apiClient.get(`/cases/${caseId}/timeline`);
  },

  // Discussions
  getCaseDiscussions: async (caseId) => {
    return apiClient.get(`/cases/${caseId}/discussions`);
  },
  addCaseDiscussion: async (caseId, commentData) => {
    return apiClient.post(`/cases/${caseId}/discussions`, commentData);
  },
  updateCaseDiscussion: async (caseId, messageId, content) => {
    return apiClient.put(`/cases/${caseId}/discussions/${messageId}`, { content });
  },
  deleteCaseDiscussion: async (caseId, messageId) => {
    return apiClient.delete(`/cases/${caseId}/discussions/${messageId}`);
  }
};

export default caseService;
