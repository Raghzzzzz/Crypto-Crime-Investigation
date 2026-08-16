import aiInferenceService from '../services/aiInferenceService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getRiskScore = async (req, res) => {
  try {
    const { address } = req.params;
    const prediction = await aiInferenceService.predictWalletRisk(address);
    return successResponse(res, prediction, 'Risk score and attributions computed');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_RISK_SCORE');
  }
};

export const getRiskDistribution = async (req, res) => {
  try {
    const distribution = [
      { name: 'Critical (80-100)', value: 18, color: '#EF4444' },
      { name: 'High (60-79)', value: 27, color: '#F97316' },
      { name: 'Moderate (40-59)', value: 33, color: '#EAB308' },
      { name: 'Low (0-39)', value: 22, color: '#10B981' }
    ];
    return successResponse(res, distribution, 'Network risk distribution retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_RISK_DIST');
  }
};

export default {
  getRiskScore,
  getRiskDistribution
};
