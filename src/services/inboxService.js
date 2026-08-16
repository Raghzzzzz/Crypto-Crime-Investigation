import apiClient from './apiClient';

export const inboxService = {
  getInbox: async (params = {}) => {
    return apiClient.get('/inbox', { params });
  },

  getUnreadCount: async () => {
    return apiClient.get('/inbox/unread-count');
  },

  acceptInvitation: async (inboxId) => {
    return apiClient.post(`/inbox/${inboxId}/accept`);
  },

  declineInvitation: async (inboxId) => {
    return apiClient.post(`/inbox/${inboxId}/decline`);
  },

  markAsRead: async (inboxId) => {
    return apiClient.patch(`/inbox/${inboxId}/read`);
  },

  markAllAsRead: async () => {
    return apiClient.patch('/inbox/mark-all-read');
  },

  sendInvitation: async (payload) => {
    return apiClient.post('/inbox/invite', payload);
  }
};

export default inboxService;
