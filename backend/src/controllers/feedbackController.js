import dbService from '../services/dbService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const submitFeedback = async (req, res) => {
  try {
    const { name, email, category, message, rating } = req.body;
    const item = await dbService.createFeedback({
      name: name || (req.user ? req.user.name : 'Anonymous Investigator'),
      email: email || (req.user ? req.user.email : ''),
      category,
      message,
      rating
    });
    return successResponse(res, item, 'Investigator feedback logged for system optimization', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_SUBMIT_FEEDBACK');
  }
};

export const getFeedback = async (req, res) => {
  try {
    const feedbacks = await dbService.getFeedback();
    return successResponse(res, feedbacks, 'Feedback entries retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_FEEDBACK');
  }
};

export default {
  submitFeedback,
  getFeedback
};
