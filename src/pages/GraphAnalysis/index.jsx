import React, { useState, useEffect, useCallback } from 'react';
import { useNodesState, useEdgesState } from '@xyflow/react';
import graphService from '../../services/graphService';

import GraphToolbar from './GraphToolbar';
import GraphCanvas from './GraphCanvas';
import Loader from '../../components/common/Loader';
import { AlertTriangle, RefreshCw, Info, ShieldCheck, Database } from 'lucide-react';

export default function GraphAnalysisPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [allNodes, setAllNodes] = useState([]);
  const [currentScenario, setCurrentScenario] = useState('lazarus');
  const [scenarioMeta, setScenarioMeta] = useState({
    name: 'Lazarus Group Multi-Hop Mixer & CEX Peeling',
    description: 'State-sponsored APT38 peel-chain routing stolen funds through Tornado Cash and CEX off-ramps.'
  });
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [isHeatmap, setIsHeatmap] = useState(false);
  const [isFlowHighlighted, setIsFlowHighlighted] = useState(true);
  const [pathResult, setPathResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGraph = useCallback(async (scenarioKey = currentScenario) => {
    setLoading(true);
    setError(null);
    try {
      const res = await graphService.getTopology(scenarioKey);
      const payload = res?.data || res;
      if (payload && payload.nodes && payload.edges) {
        setNodes(payload.nodes);
        setEdges(payload.edges);
        setAllNodes(payload.nodes);
        if (payload.scenarioName) {
          setScenarioMeta({
            name: payload.scenarioName,
            description: payload.scenarioDescription
          });
        }
      }
    } catch (err) {
      console.warn('Graph API warning:', err.message);
      setError('Unable to stream live Neo4j topology. Click Retry to reconnect.');
    } finally {
      setLoading(false);
    }
  }, [currentScenario, setNodes, setEdges]);

  useEffect(() => {
    fetchGraph(currentScenario);
  }, [currentScenario, fetchGraph]);

  const handleSelectScenario = (newScenario) => {
    setCurrentScenario(newScenario);
    setFilterRisk('ALL');
    setPathResult(null);
  };

  const handleFilterChange = (riskCategory) => {
    setFilterRisk(riskCategory);
    if (riskCategory === 'ALL') {
      setNodes(allNodes);
    } else {
      setNodes(
        allNodes.filter(
          (n) =>
            n.data?.type === riskCategory ||
            n.data?.riskCategory === riskCategory ||
            (riskCategory === 'High Risk' && (n.data?.riskScore >= 70 || n.data?.riskCategory === 'HIGH')) ||
            (riskCategory === 'Exchange' && n.data?.type === 'Exchange') ||
            (riskCategory === 'Mixer' && n.data?.type === 'Mixer') ||
            (riskCategory === 'Darknet' && n.data?.type === 'Darknet') ||
            (riskCategory === 'Safe' && (n.data?.type === 'Safe' || n.data?.riskScore < 30))
        )
      );
    }
  };

  const handleFindShortestPath = async () => {
    try {
      const sourceNode = allNodes[0]?.data?.address || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
      const targetNode = allNodes[allNodes.length - 1]?.data?.address || '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE';

      const res = await graphService.getShortestPath(sourceNode, targetNode);
      const payload = res?.data || res;
      if (payload && payload.pathNodes) {
        setPathResult(payload.pathNodes.map((p) => `${p.label} (${p.id.slice(0, 8)}...)`));
        return;
      }
    } catch (err) {
      console.warn('Dijkstra API warning:', err.message);
    }
  };

  const toggleMoneyFlowAnimation = () => {
    setIsFlowHighlighted(!isFlowHighlighted);
    setEdges((prev) => prev.map((e) => ({ ...e, animated: !isFlowHighlighted })));
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-100px)] flex items-center justify-center p-12 glass-panel">
        <Loader text="Initializing Neo4j Graph Engine & Rendering High-Velocity Hops..." />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchGraph(currentScenario)}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Stream
          </button>
        </div>
      )}

      {/* Analysis Control Toolbar */}
      <GraphToolbar
        currentScenario={currentScenario}
        onSelectScenario={handleSelectScenario}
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
        nodesCount={nodes.length}
        edgesCount={edges.length}
      />

      {/* Forensic Intelligence Description Banner */}
      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-slate-300">
            <strong className="text-white font-semibold">{scenarioMeta.name}:</strong> {scenarioMeta.description}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300">
            Dijkstra Shortest Path Engine Active
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-400">
            Zero-Knowledge Mixer Trace
          </span>
        </div>
      </div>

      {/* Flow Canvas Area */}
      <div className="h-[calc(100vh-230px)] min-h-[520px]">
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          isHeatmap={isHeatmap}
          pathResult={pathResult}
          setPathResult={setPathResult}
        />
      </div>
    </div>
  );
}
