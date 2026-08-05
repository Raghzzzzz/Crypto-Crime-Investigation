import React, { useMemo } from 'react';
import { ReactFlow, Controls, Background } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import WalletNode from '../../components/WalletNode';
import { Activity, ArrowRight, BrainCircuit } from 'lucide-react';

export default function DashboardGraph({ filteredNodes, graphEdgesData, onNavigate }) {
  const nodeTypes = useMemo(() => ({ customWallet: WalletNode }), []);

  return (
    <div className="glass-panel p-5 flex flex-col justify-between h-full min-h-[380px] relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 z-10">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk']">
            Active Transaction Graph
          </h3>
        </div>
        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
          Live Topology Preview
        </span>
      </div>

      {/* Mini React Flow Preview */}
      <div className="w-full flex-1 min-h-[240px] rounded-xl overflow-hidden bg-[#070B14] border border-slate-800/80 relative">
        <ReactFlow
          nodes={filteredNodes}
          edges={graphEdgesData}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          preventScrolling={false}
        >
          <Background color="#1F2937" gap={20} size={1} />
        </ReactFlow>
      </div>

      {/* Footer Navigation Button */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between z-10">
        <span className="text-[10px] text-slate-400 font-mono">
          7 Active Nodes • Money Flow Tracer
        </span>
        <button
          onClick={() => onNavigate('graph')}
          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-md shadow-blue-900/30 hover:scale-[1.02]"
        >
          Open Full Graph Analysis <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
