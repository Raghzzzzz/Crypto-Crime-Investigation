import React from 'react';
import { TrendingUp } from 'lucide-react';

export default function DashboardCards({ statsData }) {
  const currentStats = statsData || {
    totalWalletsAnalysed: '0',
    walletsFlagged: '0',
    highRiskWallets: '0',
    transactionsAnalysed: '0',
    casesFiled: '0',
    moneyLaundered: '$0',
    recoveredAssets: '$0',
    avgRiskScore: '0'
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {[
        { label: 'Wallets Analysed', val: currentStats.totalWalletsAnalysed, change: '+12.4%', color: 'text-blue-400', border: 'border-blue-900/40' },
        { label: 'Wallets Flagged', val: currentStats.walletsFlagged, change: '+8.1%', color: 'text-amber-400', border: 'border-amber-900/40' },
        { label: 'High Risk Wallets', val: currentStats.highRiskWallets, change: '+14.2%', color: 'text-red-400', border: 'border-red-900/40' },
        { label: 'Tx Analysed', val: currentStats.transactionsAnalysed, change: '+22.0%', color: 'text-cyan-400', border: 'border-cyan-900/40' },
        { label: 'Cases Filed', val: currentStats.casesFiled, change: '+5', color: 'text-purple-400', border: 'border-purple-900/40' },
        { label: 'Laundered Trace', val: currentStats.moneyLaundered, change: '+$140M', color: 'text-red-500', border: 'border-red-950' },
        { label: 'Recovered Assets', val: currentStats.recoveredAssets, change: '+$24M', color: 'text-emerald-400', border: 'border-emerald-900/40' },
        { label: 'Avg Risk Score', val: `${currentStats.avgRiskScore}/100`, change: 'High', color: 'text-amber-400', border: 'border-amber-900/40' },
      ].map((card, i) => (
        <div key={i} className={`p-3 rounded-2xl bg-[#111827]/90 border ${card.border} glass-panel-hover flex flex-col justify-between`}>
          <span className="text-[10px] text-slate-400 font-medium truncate">{card.label}</span>
          <div className="mt-2">
            <span className={`text-base font-bold font-['Space_Grotesk'] ${card.color}`}>{card.val}</span>
            <div className="text-[9px] text-slate-500 mt-0.5 flex items-center gap-1 font-mono">
              <TrendingUp className="w-2.5 h-2.5 text-emerald-400" />
              {card.change}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
