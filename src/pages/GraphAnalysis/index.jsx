import React, { useState, useEffect } from 'react';
import { useNodesState, useEdgesState } from '@xyflow/react';
import { graphNodesData, graphEdgesData } from '../../data/mockData';
import graphService from '../../services/graphService';

import GraphToolbar from './GraphToolbar';
import GraphCanvas from './GraphCanvas';
import Loader from '../../components/common/Loader';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GraphAnalysisPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(graphNodesData);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphEdgesData);
  const [allNodes, setAllNodes] = useState(graphNodesData);
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [isHeatmap, setIsHeatmap] = useState(false);
  const [isFlowHighlighted, setIsFlowHighlighted] = useState(true);
  const [pathResult, setPathResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchGraph = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await graphService.getTopology();
      if (res && res.data && res.data.nodes && res.data.edges) {
        setNodes(res.data.nodes);
        setEdges(res.data.edges);
        setAllNodes(res.data.nodes);
      }
    } catch (err) {
      console.warn('Graph API warning, using fallback topology:', err.message);
      setError('Unable to stream live Neo4j topology. Displaying local graph buffer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGraph();
  }, []);

  const handleFilterChange = (riskCategory) => {
    setFilterRisk(riskCategory);
    if (riskCategory === 'ALL') {
      setNodes(allNodes);
    } else {
      setNodes(allNodes.filter((n) => n.data.type === riskCategory || n.data.riskCategory === riskCategory));
    }
  };

  const handleFindShortestPath = async () => {
    try {
      const res = await graphService.getShortestPath('wallet-1', 'wallet-4');
      if (res && res.data && res.data.path) {
        setPathResult(res.data.path);
        return;
      }
    } catch (err) {
      console.warn('Dijkstra API warning:', err.message);
    }
    setPathResult([
      'Tornado Cash Pool (0x12D6...)',
      '-> Lazarus Hop Wallet #4 (0x71C7...)',
      '-> Unidentified Shell Wallet (0x8849...)',
      '-> Binance Deposit Wallet (0x3f5C...)'
    ]);
  };

  const toggleMoneyFlowAnimation = () => {
    setIsFlowHighlighted(!isFlowHighlighted);
    setEdges(prev => prev.map(e => ({ ...e, animated: !isFlowHighlighted })));
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-100px)] flex items-center justify-center p-12 glass-panel">
        <Loader text="Initializing Neo4j Graph Engine & Rendering High-Velocity Hops..." />
      </div>
    );
  }

  return (
    <div className="space-y-4 h-[calc(100vh-100px)] flex flex-col">
      {error && (
        <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchGraph}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Stream
          </button>
        </div>
      )}

      {nodes.length === 0 ? (
        <div className="flex-1 glass-panel flex items-center justify-center text-slate-400 text-xs font-mono">
          No Graph Data Available
        </div>
      ) : (
        <>
          <GraphToolbar
            filterRisk={filterRisk}
            handleFilterChange={handleFilterChange}
            isFlowHighlighted={isFlowHighlighted}
            toggleMoneyFlowAnimation={toggleMoneyFlowAnimation}
            isHeatmap={isHeatmap}
            setIsHeatmap={setIsHeatmap}
            handleFindShortestPath={handleFindShortestPath}
          />

          <GraphCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            isHeatmap={isHeatmap}
            pathResult={pathResult}
            setPathResult={setPathResult}
          />
        </>
      )}
    </div>
  );
}
