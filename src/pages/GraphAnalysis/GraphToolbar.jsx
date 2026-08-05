import React from 'react';
import { GitMerge, Play, Flame, Route } from 'lucide-react';

export default function GraphToolbar({
  filterRisk,
  handleFilterChange,
  isFlowHighlighted,
  toggleMoneyFlowAnimation,
  isHeatmap,
  setIsHeatmap,
  handleFindShortestPath
}) {
  return (
    <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <GitMerge className="w-5 h-5 text-cyan-400" />
          <h1 className="text-base font-bold text-white font-['Space_Grotesk']">
            Full-Screen Graph Analysis Engine
          </h1>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
          7 Active Nodes • 6 Interconnected Hops
        </span>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Category Filters */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
          {['ALL', 'Mixer', 'High Risk', 'Exchange', 'Safe'].map((cat) => (
            <button
              key={cat}
              onClick={() => handleFilterChange(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                filterRisk === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Flow Animation Toggle */}
        <button
          onClick={toggleMoneyFlowAnimation}
          className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${
            isFlowHighlighted
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 glow-blue'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          <Play className="w-3.5 h-3.5 text-cyan-400" />
          Money Flow Tracer
        </button>

        {/* Heatmap Toggle */}
        <button
          onClick={() => setIsHeatmap(!isHeatmap)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${
            isHeatmap
              ? 'bg-red-500/20 text-red-300 border-red-500/40 glow-red'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-red-400" />
          Heatmap Density
        </button>

        {/* Path Finder Action */}
        <button
          onClick={handleFindShortestPath}
          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-md shadow-blue-900/30"
        >
          <Route className="w-3.5 h-3.5" />
          Find Shortest Laundering Path
        </button>
      </div>
    </div>
  );
}
