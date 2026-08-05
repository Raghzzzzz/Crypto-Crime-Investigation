import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Shield, AlertTriangle, ArrowRightLeft, ShieldCheck, HelpCircle, Layers } from 'lucide-react';

export default function WalletNode({ data }) {
  const getRiskTheme = (type, riskScore) => {
    if (type === 'Mixer') return { bg: 'bg-purple-950/80', border: 'border-purple-500', glow: 'glow-purple', text: 'text-purple-400', badge: 'bg-purple-500/20 text-purple-300' };
    if (type === 'Darknet' || riskScore >= 90) return { bg: 'bg-red-950/80', border: 'border-red-500', glow: 'glow-red', text: 'text-red-400', badge: 'bg-red-500/20 text-red-300' };
    if (type === 'Exchange') return { bg: 'bg-blue-950/80', border: 'border-blue-500', glow: 'glow-blue', text: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-300' };
    if (riskScore >= 50) return { bg: 'bg-amber-950/80', border: 'border-amber-500', glow: 'glow-orange', text: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300' };
    if (type === 'Safe' || riskScore < 30) return { bg: 'bg-emerald-950/80', border: 'border-emerald-500', glow: 'glow-green', text: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300' };
    return { bg: 'bg-slate-900/80', border: 'border-slate-600', glow: '', text: 'text-slate-300', badge: 'bg-slate-700/40 text-slate-300' };
  };

  const theme = getRiskTheme(data.type, data.riskScore);

  const getIcon = () => {
    if (data.type === 'Mixer') return <ArrowRightLeft className="w-4 h-4 text-purple-400" />;
    if (data.type === 'Exchange') return <Layers className="w-4 h-4 text-blue-400" />;
    if (data.riskScore >= 80) return <AlertTriangle className="w-4 h-4 text-red-400" />;
    if (data.riskScore < 30) return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
    return <HelpCircle className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className={`px-4 py-3 rounded-xl border ${theme.border} ${theme.bg} ${theme.glow} shadow-xl backdrop-blur-md min-w-[210px] transition-all hover:scale-105 cursor-pointer`}>
      <Handle type="target" position={Position.Top} className="!bg-cyan-500 !w-3 !h-3 !border-2 !border-slate-900" />
      
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 font-medium text-xs text-slate-200 truncate max-w-[130px]">
          {getIcon()}
          <span className="truncate">{data.label}</span>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${theme.badge}`}>
          Score {data.riskScore}
        </span>
      </div>

      <div className="text-[11px] font-mono text-slate-400 truncate mb-1">
        {data.address ? `${data.address.slice(0, 6)}...${data.address.slice(-4)}` : '0x...'}
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-800/80">
        <span className="font-semibold text-slate-300">{data.amount}</span>
        <span className="uppercase text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">{data.chain || 'ETH'}</span>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-cyan-500 !w-3 !h-3 !border-2 !border-slate-900" />
    </div>
  );
}
