import React, { useState, useEffect } from 'react';
import caseService from '../../services/caseService';

export default function DashboardCases({ onNavigate }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCases = async () => {
      try {
        const res = await caseService.getCases();
        const items = res?.data || res?.cases || [];
        setCases(items.slice(0, 5));
      } catch {
        setCases([]);
      } finally {
        setLoading(false);
      }
    };
    loadCases();
  }, []);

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
              <th className="pb-2.5">Title</th>
              <th className="pb-2.5">Risk Level</th>
              <th className="pb-2.5">Status</th>
              <th className="pb-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {cases.length === 0 && !loading && (
              <tr>
                <td colSpan="6" className="py-6 text-center text-slate-500 font-mono">
                  No active cases filed. Click "View All Cases" to register a docket.
                </td>
              </tr>
            )}
            {cases.map((c) => (
              <tr key={c.id || c.caseNumber} className="hover:bg-slate-800/40 transition">
                <td className="py-3 font-mono font-medium text-cyan-400">{c.caseNumber || c.id}</td>
                <td className="py-3 font-mono text-slate-300">
                  {c.targetAddress ? `${c.targetAddress.slice(0, 8)}...${c.targetAddress.slice(-4)}` : '0x71C7...976F'}
                </td>
                <td className="py-3 text-slate-300">{c.title || 'Cryptocurrency Investigation'}</td>
                <td className="py-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    c.riskLevel === 'CRITICAL' || c.risk === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                  }`}>
                    {c.riskLevel || c.risk || 'HIGH'}
                  </span>
                </td>
                <td className="py-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {c.status || 'Active Investigation'}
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
