import React from 'react';
import { networkMonitorData } from '../data/mockData';
import { 
  Activity, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Zap, 
  Layers, 
  Radio 
} from 'lucide-react';

export default function NetworkMonitorView() {
  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
            Multi-Chain Network Node Health Monitor
          </h1>
          <p className="text-xs text-slate-400">
            Real-time RPC node telemetry across Bitcoin, Ethereum, BNB Chain, Polygon, Solana, and Avalanche layer-1/layer-2 networks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-3 py-1.5 rounded-xl border border-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            6/6 RPC Nodes Operational
          </span>
        </div>
      </div>

      {/* Grid of Multi-Chain Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {networkMonitorData.map((node, idx) => (
          <div key={idx} className="glass-panel p-5 space-y-4 hover:border-cyan-500/40 transition">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-950/80 border border-blue-800 flex items-center justify-center font-bold text-cyan-400 text-xs font-mono">
                  {node.chain.slice(0, 3).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-['Space_Grotesk']">{node.chain}</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Block {node.block}</span>
                </div>
              </div>

              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                node.status === 'HEALTHY' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
              }`}>
                ● {node.status}
              </span>
            </div>

            {/* Metrics List */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Avg Block Time</span>
                <div className="font-mono font-bold text-white mt-0.5">{node.avgBlockTime}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Network TPS</span>
                <div className="font-mono font-bold text-cyan-400 mt-0.5">{node.tps}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Current Gas Price</span>
                <div className="font-mono font-bold text-amber-400 mt-0.5">{node.gasPrice}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Hashrate / Security</span>
                <div className="font-mono text-xs text-slate-200 truncate mt-0.5">{node.hashrate}</div>
              </div>
            </div>

            {/* Health Score Bar */}
            <div className="pt-2">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono">
                <span>Node Telemetry Sync</span>
                <span>{node.healthScore}% Optimal</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${node.healthScore}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
