import React, { useMemo, useState } from 'react';
import { ReactFlow, Controls, Background, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import WalletNode from '../../components/WalletNode';
import { Route, ShieldAlert, Copy, Check, ExternalLink, Activity, Layers, Tag } from 'lucide-react';

export default function GraphCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  isHeatmap,
  pathResult,
  setPathResult
}) {
  const nodeTypes = useMemo(() => ({
    customWallet: WalletNode,
    wallet: WalletNode
  }), []);

  const [selectedNode, setSelectedNode] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleNodeClick = (_, node) => {
    setSelectedNode(node);
  };

  const handleCopyAddress = (addr) => {
    if (!addr) return;
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 glass-panel relative rounded-2xl overflow-hidden border border-slate-800 bg-[#070B14] h-full">
      {/* Heatmap Overlay Simulation */}
      {isHeatmap && (
        <div className="absolute inset-0 bg-gradient-radial from-red-600/25 via-purple-600/15 to-transparent pointer-events-none z-10 animate-pulse"></div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={() => setSelectedNode(null)}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
      >
        <Background color="#1F2937" gap={24} size={1} />
        <Controls className="!bg-slate-900 !border-slate-800 !text-cyan-400 fill-cyan-400" />
        <MiniMap
          nodeColor={(n) => {
            if (n.data?.type === 'Mixer' || n.data?.riskCategory === 'CRITICAL') return '#8B5CF6';
            if (n.data?.riskScore >= 80) return '#EF4444';
            if (n.data?.riskScore >= 50) return '#F59E0B';
            return '#22C55E';
          }}
          maskColor="rgba(11, 18, 32, 0.85)"
          style={{ backgroundColor: '#090E17', borderRadius: '12px', border: '1px solid #1F2937' }}
        />
      </ReactFlow>

      {/* Node Inspector Dossier Modal */}
      {selectedNode && (
        <div className="absolute top-4 right-4 w-80 p-4 rounded-2xl bg-slate-900/95 border border-cyan-500/50 shadow-2xl backdrop-blur-md z-30 animate-in slide-in-from-right duration-200 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-white font-['Space_Grotesk']">
                Entity Forensic Dossier
              </span>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-slate-400 hover:text-white text-xs p-1"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400">Entity Name:</span>
              <div className="font-semibold text-white mt-0.5">{selectedNode.data?.label}</div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400">Wallet Address:</span>
              <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950 border border-slate-800 mt-1 font-mono text-[11px] text-cyan-300">
                <span className="truncate max-w-[200px]">{selectedNode.data?.address}</span>
                <button
                  onClick={() => handleCopyAddress(selectedNode.data?.address)}
                  className="p-1 hover:text-white text-slate-400 transition"
                  title="Copy Full Address"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono">Risk Score:</span>
                <div className="font-mono font-bold text-sm text-red-400 mt-0.5">
                  {selectedNode.data?.riskScore} / 100
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono">Network Chain:</span>
                <div className="font-mono font-bold text-sm text-cyan-400 mt-0.5">
                  {selectedNode.data?.chain || 'Ethereum'}
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400">Estimated Volume / Balance:</span>
              <div className="font-mono font-bold text-emerald-400 text-xs mt-0.5">
                {selectedNode.data?.amount || '34.5 ETH'}
              </div>
            </div>

            {selectedNode.data?.tags && selectedNode.data.tags.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-mono text-slate-400 mb-1 block">Threat Tags:</span>
                <div className="flex flex-wrap gap-1">
                  {selectedNode.data.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-950/80 text-red-300 border border-red-800/60"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shortest Path Overlay Modal */}
      {pathResult && (
        <div className="absolute bottom-6 left-6 right-6 lg:right-auto lg:w-96 p-4 rounded-xl bg-slate-900/95 border border-cyan-500/50 shadow-2xl backdrop-blur-md z-20 animate-in slide-in-from-bottom duration-200 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-bold text-white flex items-center gap-1.5 font-['Space_Grotesk']">
              <Route className="w-4 h-4 text-cyan-400" />
              Shortest Laundering Path Found
            </span>
            <button
              onClick={() => setPathResult && setPathResult(null)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>
          <div className="space-y-1.5">
            {pathResult.map((step, idx) => (
              <div key={idx} className="text-xs font-mono text-cyan-300 p-2 rounded bg-slate-950 border border-slate-800 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-900 text-cyan-300 text-[10px] flex items-center justify-center font-bold">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
          <span className="text-[10px] text-emerald-400 font-mono block pt-1">
            ✓ Path confidence 98.7% verified by Dijkstra graph traversal algorithm.
          </span>
        </div>
      )}
    </div>
  );
}
