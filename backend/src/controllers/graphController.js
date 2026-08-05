import { graphNodesData, graphEdgesData } from '../data/mockData.js';
import { findShortestLaunderingPath } from '../utils/dijkstra.js';

export const getGraphTopology = (req, res) => {
  res.json({
    success: true,
    data: {
      nodes: graphNodesData,
      edges: graphEdgesData
    }
  });
};

export const getShortestPath = (req, res) => {
  const { sourceWallet, targetWallet } = req.body;
  const path = findShortestLaunderingPath(sourceWallet || 'wallet-1', targetWallet || 'wallet-4');
  res.json({
    success: true,
    data: {
      path,
      hopCount: path.length,
      confidence: "98.7%",
      algorithm: "Dijkstra Graph Traversal Engine"
    }
  });
};

export const getNodeDetails = (req, res) => {
  const { wallet } = req.params;
  const targetNode = graphNodesData.find(n => n.id === wallet || n.data.address === wallet);
  res.json({
    success: true,
    data: targetNode ? targetNode.data : graphNodesData[0].data
  });
};

export const getHeatmapData = (req, res) => {
  res.json({
    success: true,
    data: {
      highDensityNodes: ['wallet-1', 'wallet-3'],
      mediumDensityNodes: ['wallet-2', 'wallet-5', 'wallet-7'],
      lowDensityNodes: ['wallet-4', 'wallet-6']
    }
  });
};
