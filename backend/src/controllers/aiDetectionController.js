import aiInferenceService from '../services/aiInferenceService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getAnomalies = async (req, res) => {
  try {
    const anomalies = await aiInferenceService.detectAnomalies();
    return successResponse(res, anomalies, 'AI anomaly detections retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_ANOMALIES');
  }
};

export const predictRisk = async (req, res) => {
  try {
    const { address } = req.params;
    if (!address) {
      return errorResponse(res, 'Address is required.', 400, 'ERR_INVALID_ADDRESS');
    }
    const prediction = await aiInferenceService.predictWalletRisk(address);
    return successResponse(res, prediction, 'GraphSAGE GNN prediction & SHAP attributions computed');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_PREDICT_RISK');
  }
};

export const getModelMetrics = async (req, res) => {
  try {
    const metrics = await aiInferenceService.getModelMetrics();
    return successResponse(res, metrics, 'Model architecture metrics retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_METRICS');
  }
};

export const getConfusionMatrix = async (req, res) => {
  try {
    const matrix = await aiInferenceService.getConfusionMatrix();
    return successResponse(res, matrix, 'AI 21,000 ground truth benchmark retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_CONFUSION_MATRIX');
  }
};

export default {
  getAnomalies,
  predictRisk,
  getModelMetrics,
  getConfusionMatrix
};
