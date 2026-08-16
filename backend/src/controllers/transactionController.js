import blockchainIndexerService from '../services/blockchainIndexerService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getTransactionByHash = async (req, res) => {
  try {
    const { hash } = req.params;
    if (!hash) {
      return errorResponse(res, 'Transaction hash is required.', 400, 'ERR_INVALID_TX_HASH');
    }
    const decoded = await blockchainIndexerService.decodeTransaction(hash);
    return successResponse(res, decoded, 'Transaction forensic detail retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_TX');
  }
};

export const decodeTransactionPayload = async (req, res) => {
  try {
    const { hash } = req.params;
    const decoded = await blockchainIndexerService.decodeTransaction(hash);
    return successResponse(res, decoded, 'Transaction payload successfully decoded');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DECODE_TX');
  }
};

export default {
  getTransactionByHash,
  decodeTransactionPayload
};
