import React from 'react';
import { GitMerge, Play, Flame, Route, RotateCcw, ShieldAlert, Database, Layers } from 'lucide-react';

export default function GraphToolbar({
  scenarios = [],
  currentScenario = 'lazarus',
  onSelectScenario,
  filterRisk,
  onFilterChange,
  isFlowHighlighted,
  onToggleFlow,
  isHeatmap,
  onToggleHeatmap,
  onFindPath,
  onReset,
  nodesCount = 0,
  edgesCount = 0
}) {
  return (
    <div className="glass-panel p-4 space-y-3 shrink-0">
      {/* Top Row: Title, Scenario Switcher & Live Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <GitMerge className="w-5 h-5 text-cyan-400" />
            <h1 className="text-base font-bold text-white font-['Space_Grotesk']">
              Multi-Chain Graph Analysis Engine
            </h1>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-blue-950/80 text-cyan-300 border border-cyan-800/60 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            {nodesCount} Active Nodes • {edgesCount} Interconnected Hops
          </span>
        </div>

        {/* Forensic Scenario Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase font-mono text-slate-400 flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-cyan-400" /> Scenario:
          </span>
          <select
            value={currentScenario}
            onChange={(e) => onSelectScenario && onSelectScenario(e.target.value)}
            className="bg-slate-900 border border-cyan-500/40 rounded-xl px-3 py-1.5 text-xs text-cyan-200 font-semibold focus:outline-none focus:border-cyan-400 transition"
          >
            <option value="lazarus">Lazarus Group Mixer & CEX Peeling (ETH)</option>
            <option value="ransomware">LockBit 3.0 Ransomware Cross-Chain Hop (BTC/AVAX)</option>
            <option value="darknet">Hydra Darknet Market Vendor Ring (ETH/Shield)</option>
            <option value="defi">DeFi Flash Loan Exploit & Sandwich Drain (ETH)</option>
          </select>
        </div>
      </div>

      {/* Bottom Row: Filter Badges & Interactive Mode Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/60">
        {/* Category Filters */}
        <div className="flex items-center bg-slate-900/90 border border-slate-800 rounded-xl p-1 text-xs gap-0.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 px-2 flex items-center gap-1">
            <Layers className="w-3 h-3" /> Filter:
          </span>
          {['ALL', 'Mixer', 'Darknet', 'High Risk', 'Exchange', 'Safe'].map((cat) => (
            <button
              key={cat}
              onClick={() => onFilterChange && onFilterChange(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                filterRisk === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Analysis Tools & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Flow Animation Toggle */}
          <button
            onClick={onToggleFlow}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${
              isFlowHighlighted
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm shadow-cyan-900/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isFlowHighlighted ? 'text-cyan-400' : 'text-slate-400'}`} />
            Money Flow Tracer
          </button>

          {/* Heatmap Toggle */}
          <button
            onClick={onToggleHeatmap}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${
              isHeatmap
                ? 'bg-red-500/20 text-red-300 border-red-500/50 shadow-sm shadow-red-900/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className={`w-3.5 h-3.5 ${isHeatmap ? 'text-red-400' : 'text-slate-400'}`} />
            Heatmap Density
          </button>

          {/* Path Finder Action */}
          <button
            onClick={onFindPath}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-md shadow-blue-900/30"
          >
            <Route className="w-3.5 h-3.5" />
            Find Shortest Laundering Path
          </button>

          {/* Reset Action */}
          <button
            onClick={onReset}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Reset Canvas Layout & Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
