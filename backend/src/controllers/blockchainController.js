import blockchainIndexerService from '../services/blockchainIndexerService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getLiveBlocks = async (req, res) => {
  try {
    const blocks = await blockchainIndexerService.getMultiChainBlocks();
    return successResponse(res, blocks, 'Live multi-chain block feed retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_BLOCKS');
  }
};

export const getSupportedChains = async (req, res) => {
  try {
    const chains = blockchainIndexerService.getSupportedChains();
    return successResponse(res, chains, 'Supported blockchain networks retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_CHAINS');
  }
};

export const getVerifiedContracts = async (req, res) => {
  try {
    const contracts = await blockchainIndexerService.getEthereumVerifiedContracts();
    return successResponse(res, contracts, 'Verified smart contracts retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_CONTRACTS');
  }
};

export default {
  getLiveBlocks,
  getSupportedChains,
  getVerifiedContracts
};
