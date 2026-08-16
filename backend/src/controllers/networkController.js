import { successResponse } from '../utils/apiResponse.js';

export const getNetworkNodes = (req, res) => {
  const nodes = [
    { id: '1', chain: 'Ethereum Mainnet', nodeUrl: 'https://cloudflare-eth.com', latency: '18ms', blockHeight: 21940112, status: 'ONLINE', peerCount: 142 },
    { id: '2', chain: 'Bitcoin Mainnet', nodeUrl: 'https://mempool.space/api', latency: '24ms', blockHeight: 884120, status: 'ONLINE', peerCount: 98 },
    { id: '3', chain: 'Solana Mainnet-Beta', nodeUrl: 'https://api.mainnet-beta.solana.com', latency: '12ms', blockHeight: 312849001, status: 'ONLINE', peerCount: 2150 },
    { id: '4', chain: 'Polygon PoS', nodeUrl: 'https://polygon-rpc.com', latency: '16ms', blockHeight: 64910221, status: 'ONLINE', peerCount: 84 }
  ];
  return successResponse(res, nodes, 'Network RPC nodes retrieved');
};

export default {
  getNetworkNodes
};
