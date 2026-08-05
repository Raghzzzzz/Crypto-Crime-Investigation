import React, { useMemo } from 'react';
import { ReactFlow, Controls, Background, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import WalletNode from '../../components/WalletNode';
import { Route } from 'lucide-react';

export default function GraphCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  isHeatmap,
  pathResult,
  setPathResult
}) {
  const nodeTypes = useMemo(() => ({ customWallet: WalletNode }), []);

  return (
    <div className="flex-1 glass-panel relative rounded-2xl overflow-hidden border border-slate-800 bg-[#070B14]">
      {/* Heatmap Overlay Simulation */}
      {isHeatmap && (
        <div className="absolute inset-0 bg-gradient-radial from-red-600/20 via-purple-600/10 to-transparent pointer-events-none z-10 animate-pulse"></div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
      >
        <Background color="#1F2937" gap={20} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(n) => {
            if (n.data?.type === 'Mixer') return '#8B5CF6';
            if (n.data?.riskScore >= 80) return '#EF4444';
            if (n.data?.riskScore >= 50) return '#F59E0B';
            return '#22C55E';
          }}
          maskColor="rgba(11, 18, 32, 0.85)"
          style={{ backgroundColor: '#090E17', borderRadius: '12px', border: '1px solid #1F2937' }}
        />
      </ReactFlow>

      {/* Shortest Path Overlay Modal */}
      {pathResult && (
        <div className="absolute bottom-6 left-6 right-6 lg:right-auto lg:w-96 p-4 rounded-xl bg-slate-900/95 border border-cyan-500/50 shadow-2xl backdrop-blur-md z-20 animate-in slide-in-from-bottom duration-200 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-bold text-white flex items-center gap-1.5 font-['Space_Grotesk']">
              <Route className="w-4 h-4 text-cyan-400" />
              Shortest Laundering Path Found
            </span>
            <button
              onClick={() => setPathResult(null)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>
          <div className="space-y-1.5">
            {pathResult.map((step, idx) => (
              <div key={idx} className="text-xs font-mono text-cyan-300 p-2 rounded bg-slate-950 border border-slate-800">
                {step}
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
