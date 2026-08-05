import React from 'react';
import { recentCases } from '../../data/mockData';

export default function DashboardCases({ onNavigate }) {
  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white font-['Space_Grotesk']">
          Active Investigation Cases
        </h3>
        <button
          onClick={() => onNavigate('cases')}
          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
        >
          View All Cases
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="pb-2.5">Case ID</th>
              <th className="pb-2.5">Target Wallet</th>
              <th className="pb-2.5">Crime Type</th>
              <th className="pb-2.5">Risk Level</th>
              <th className="pb-2.5">Status</th>
              <th className="pb-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {recentCases.map((c) => (
              <tr key={c.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3 font-mono font-medium text-cyan-400">{c.id}</td>
                <td className="py-3 font-mono text-slate-300">{c.wallet.slice(0, 8)}...{c.wallet.slice(-4)}</td>
                <td className="py-3 text-slate-300">{c.crimeType}</td>
                <td className="py-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    c.risk === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                  }`}>
                    {c.risk}
                  </span>
                </td>
                <td className="py-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {c.status}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <button
                    onClick={() => onNavigate('cases')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white transition text-[11px]"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
