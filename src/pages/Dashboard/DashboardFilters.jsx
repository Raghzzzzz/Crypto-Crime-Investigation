import React from 'react';
import { Filter, Calendar } from 'lucide-react';

export default function DashboardFilters({ 
  selectedChain, 
  setSelectedChain, 
  selectedRisk, 
  setSelectedRisk 
}) {
  return (
    <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-cyan-400 font-semibold font-['Space_Grotesk']">
          <Filter className="w-4 h-4" />
          <span>Dashboard Filters:</span>
        </div>

        {/* Blockchain Filter */}
        <select
          value={selectedChain}
          onChange={(e) => setSelectedChain(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
        >
          <option value="ALL">All Blockchains (ETH, BTC, SOL, BNB)</option>
          <option value="ETH">Ethereum (ETH)</option>
          <option value="BTC">Bitcoin (BTC)</option>
          <option value="SOL">Solana (SOL)</option>
          <option value="BNB">BNB Chain (BNB)</option>
        </select>

        {/* Risk Level Filter */}
        <select
          value={selectedRisk}
          onChange={(e) => setSelectedRisk(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
        >
          <option value="ALL">All Risk Levels</option>
          <option value="High Risk">High Risk / Critical</option>
          <option value="Medium Risk">Medium Risk</option>
          <option value="Safe">Safe Endpoints</option>
        </select>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
        <Calendar className="w-3.5 h-3.5 text-slate-400" />
        <span>Real-Time Status</span>
      </div>
    </div>
  );
}
