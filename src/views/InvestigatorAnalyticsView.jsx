import React, { useState, useEffect } from 'react';
import analyticsService from '../services/analyticsService';
import { 
  BarChart2, 
  Trophy, 
  CheckCircle2, 
  Briefcase, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  Users 
} from 'lucide-react';

export default function InvestigatorAnalyticsView() {
  const [overview, setOverview] = useState({
    casesAssigned: 14,
    casesClosed: 11,
    activeInvestigations: 3,
    successRate: '92.8%',
    resolutionTimeAvg: '4.2 Days',
    evidenceCollected: 48,
    reportsGenerated: 19
  });
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [overviewRes, leaderRes] = await Promise.allSettled([
          analyticsService.getOverview(),
          analyticsService.getLeaderboard()
        ]);
        if (overviewRes.status === 'fulfilled' && overviewRes.value?.data) {
          setOverview(overviewRes.value.data);
        }
        if (leaderRes.status === 'fulfilled' && leaderRes.value?.data) {
          setLeaderboard(leaderRes.value.data);
        }
      } catch (e) {}
    };
    loadAnalytics();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="glass-panel p-6">
        <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-cyan-400" />
          Enterprise Investigator Performance & Resolution Analytics
        </h1>
        <p className="text-xs text-slate-400">
          Agency-wide productivity metrics, case clearance rates, asset recovery velocity, and investigator performance leaderboards.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total Assigned', val: `${overview.casesAssigned || 14} Cases`, color: 'text-blue-400' },
          { label: 'Cases Solved', val: `${overview.casesClosed || 11} Cases`, color: 'text-emerald-400' },
          { label: 'Active Open', val: `${overview.activeInvestigations || 3} Cases`, color: 'text-amber-400' },
          { label: 'Avg Solved Time', val: overview.resolutionTimeAvg || '4.2 Days', color: 'text-cyan-400' },
          { label: 'Success Rate', val: overview.successRate || '92.8%', color: 'text-emerald-400' },
          { label: 'Evidence Uploads', val: `${overview.evidenceCollected || 48} Files`, color: 'text-purple-400' },
          { label: 'Reports Generated', val: `${overview.reportsGenerated || 19} Generated`, color: 'text-cyan-400' },
        ].map((c, i) => (
          <div key={i} className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 truncate block">{c.label}</span>
            <div className={`text-base font-bold font-['Space_Grotesk'] mt-1 ${c.color}`}>{c.val}</div>
          </div>
        ))}
      </div>

      {/* Investigator Leaderboard Table */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            Top Investigator Agency Leaderboard
          </h3>
          <span className="text-[10px] font-mono text-slate-400">FIU & INTERPOL Taskforce</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="pb-3">Rank</th>
                <th className="pb-3">Investigator Agent</th>
                <th className="pb-3">Agency / Taskforce</th>
                <th className="pb-3">Cases Solved</th>
                <th className="pb-3 text-right">Performance Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {leaderboard.map((row) => (
                <tr key={row.rank} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 font-mono font-bold text-cyan-400">#{row.rank}</td>
                  <td className="py-3.5 font-bold text-white flex items-center gap-2">
                    {row.investigator || row.name}
                    {row.rank === 1 && <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 font-mono">🏆 Leader</span>}
                  </td>
                  <td className="py-3.5 text-slate-300 font-mono">{row.agency}</td>
                  <td className="py-3.5 text-slate-200 font-mono font-bold">{row.casesSolved || row.solved || 0} Cases</td>
                  <td className="py-3.5 text-right font-mono font-bold text-emerald-400">{row.performanceScore || '98.5'}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
