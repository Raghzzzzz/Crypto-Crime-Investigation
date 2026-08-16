import blockchainIndexerService from '../services/blockchainIndexerService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getWalletByAddress = async (req, res) => {
  try {
    const { address } = req.params;
    if (!address) {
      return errorResponse(res, 'Wallet address is required.', 400, 'ERR_INVALID_ADDRESS');
    }
    const profile = await blockchainIndexerService.getWalletProfile(address);
    return successResponse(res, profile, 'Target wallet profile retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_WALLET');
  }
};

export const getWalletHistory = async (req, res) => {
  try {
    const { address } = req.params;
    const history = await blockchainIndexerService.getWalletLiveHistory(address);
    return successResponse(res, history, 'Wallet transaction history retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_WALLET_HISTORY');
  }
};

export default {
  getWalletByAddress,
  getWalletHistory
};
