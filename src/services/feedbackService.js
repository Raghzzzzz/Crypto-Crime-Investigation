import apiClient from './apiClient';

export const feedbackService = {
  submitFeedback: async (feedbackData) => {
    return apiClient.post('/feedback', feedbackData);
  },
  getFeedbackList: async () => {
    return apiClient.get('/feedback');
  },
  getFeedbackById: async (id) => {
    return apiClient.get(`/feedback/${id}`);
  },
  deleteFeedback: async (id) => {
    return apiClient.delete(`/feedback/${id}`);
  }
};

export default feedbackService;
