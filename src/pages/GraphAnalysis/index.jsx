import React, { useState, useEffect, useCallback } from 'react';
import { useNodesState, useEdgesState } from '@xyflow/react';
import graphService from '../../services/graphService';

import GraphToolbar from './GraphToolbar';
import GraphCanvas from './GraphCanvas';
import Loader from '../../components/common/Loader';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GraphAnalysisPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [allNodes, setAllNodes] = useState([]);
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [isHeatmap, setIsHeatmap] = useState(false);
  const [isFlowHighlighted, setIsFlowHighlighted] = useState(true);
  const [pathResult, setPathResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGraph = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await graphService.getTopology();
      const payload = res?.data || res;
      if (payload && payload.nodes && payload.edges) {
        setNodes(payload.nodes);
        setEdges(payload.edges);
        setAllNodes(payload.nodes);
      }
    } catch (err) {
      console.warn('Graph API warning:', err.message);
      setError('Unable to stream live Neo4j topology. Click Retry to reconnect.');
    } finally {
      setLoading(false);
    }
  }, [setNodes, setEdges]);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  const handleFilterChange = (riskCategory) => {
    setFilterRisk(riskCategory);
    if (riskCategory === 'ALL') {
      setNodes(allNodes);
    } else {
      setNodes(allNodes.filter((n) => n.data?.type === riskCategory || n.data?.riskCategory === riskCategory));
    }
  };

  const handleFindShortestPath = async () => {
    try {
      const res = await graphService.getShortestPath('0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE');
      const payload = res?.data || res;
      if (payload && payload.pathNodes) {
        setPathResult(payload.pathNodes.map(p => `${p.label} (${p.id.slice(0, 8)}...)`));
        return;
      }
    } catch (err) {
      console.warn('Dijkstra API warning:', err.message);
    }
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
    <div className="space-y-4">
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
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

      {/* Interactive Pathfinding Overlay */}
      {pathResult && (
        <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-800 text-cyan-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white font-mono uppercase text-[10px] px-2 py-0.5 rounded bg-cyan-900">
              Shortest Laundering Path:
            </span>
            <span className="font-mono">{pathResult.join(' → ')}</span>
          </div>
          <button
            onClick={() => setPathResult(null)}
            className="text-cyan-400 hover:text-white text-xs font-mono"
          >
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* Analysis Control Toolbar */}
      <GraphToolbar
        filterRisk={filterRisk}
        onFilterChange={handleFilterChange}
        isHeatmap={isHeatmap}
        onToggleHeatmap={() => setIsHeatmap(!isHeatmap)}
        isFlowHighlighted={isFlowHighlighted}
        onToggleFlow={toggleMoneyFlowAnimation}
        onFindPath={handleFindShortestPath}
        onReset={() => {
          setNodes(allNodes);
          setFilterRisk('ALL');
          setPathResult(null);
        }}
      />

      {/* Flow Canvas Area */}
      <div className="h-[calc(100vh-210px)] min-h-[500px]">
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          isHeatmap={isHeatmap}
        />
      </div>
    </div>
  );
}
