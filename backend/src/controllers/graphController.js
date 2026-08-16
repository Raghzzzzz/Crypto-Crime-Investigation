import neo4jService from '../services/neo4jService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getGraphData = async (req, res) => {
  try {
    const nodes = [
      { id: '1', type: 'wallet', data: { label: 'Lazarus Exploit Origin', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', riskScore: 98, riskCategory: 'CRITICAL', chain: 'ETH', balance: '145.5 ETH', tags: ['Tornado Depositor', 'OFAC Match'] }, position: { x: 250, y: 50 } },
      { id: '2', type: 'wallet', data: { label: 'Intermediate Relay Mule', address: '0x3344556677889900112233445566778899001122', riskScore: 82, riskCategory: 'HIGH', chain: 'ETH', balance: '32.1 ETH', tags: ['Peel Node'] }, position: { x: 100, y: 200 } },
      { id: '3', type: 'wallet', data: { label: 'Tornado Cash Pool (100 ETH)', address: '0x47c031236e19d024b42f8ed678034d6731999999', riskScore: 99, riskCategory: 'CRITICAL', chain: 'ETH', balance: '12,400 ETH', tags: ['Decentralized Mixer'] }, position: { x: 400, y: 200 } },
      { id: '4', type: 'wallet', data: { label: 'Binance CEX Deposit', address: '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE', riskScore: 24, riskCategory: 'LOW', chain: 'ETH', balance: '184.2 ETH', tags: ['Verified Exchange'] }, position: { x: 250, y: 350 } }
    ];

    const edges = [
      { id: 'e1-2', source: '1', target: '2', label: '145.5 ETH ($485k)', data: { amount: '145.5 ETH', time: '2 mins ago', risk: 'CRITICAL', method: 'deposit' }, animated: true },
      { id: 'e2-3', source: '2', target: '3', label: '100.0 ETH ($334k)', data: { amount: '100.0 ETH', time: '14 mins ago', risk: 'CRITICAL', method: 'mixer_deposit' }, animated: true },
      { id: 'e3-4', source: '3', target: '4', label: '89.2 ETH ($297k)', data: { amount: '89.2 ETH', time: '1 hour ago', risk: 'HIGH', method: 'cex_withdrawal' }, animated: false }
    ];

    return successResponse(res, { nodes, edges, nodesCount: nodes.length, edgesCount: edges.length }, 'Multi-chain topology graph retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_GRAPH');
  }
};

export const findShortestPath = async (req, res) => {
  try {
    const { source, target } = req.query;
    if (!source || !target) {
      return errorResponse(res, 'Source and Target wallet addresses are required.', 400, 'ERR_INVALID_PATH_PARAMS');
    }
    const pathResult = await neo4jService.findShortestPath(source, target);
    return successResponse(res, pathResult, 'Dijkstra shortest path computed');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_SHORTEST_PATH');
  }
};

export const getSuspiciousClusters = async (req, res) => {
  try {
    const { address } = req.params;
    const clusters = await neo4jService.getSuspiciousClusters(address);
    return successResponse(res, clusters, 'Suspicious clusters retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_CLUSTERS');
  }
};

export default {
  getGraphData,
  findShortestPath,
  getSuspiciousClusters
};
