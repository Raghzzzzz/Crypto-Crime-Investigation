import React from 'react';
import { Bot, ChevronRight } from 'lucide-react';

export default function DashboardBriefing({ briefingData, onNavigate }) {
  const confidence = briefingData?.confidence || '96%';
  const threatPattern = briefingData?.threatPattern || 'High probability money laundering chain detected across Ethereum & Bitcoin networks. Funds moved through three decentralized mixers (Tornado Cash) before reaching Binance & Kraken deposit endpoints.';
  const recommendation = briefingData?.recommendation || 'Issue immediate target freeze affidavit on wallet 0x71C7...976F and request exchange KYC logs for deposit address 0x3f5C.';
  const model = briefingData?.model || 'GraphSAGE Model v4.2 • Verified';

  return (
    <div className="glass-panel p-5 border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-[#111827] to-blue-950/40 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk']">
            AI Automated Intelligence Briefing
          </h3>
        </div>
        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
          Confidence: {confidence}
        </span>
      </div>

      <div className="space-y-3 text-xs text-slate-300">
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="font-semibold text-cyan-400 block mb-1">Threat Pattern Detected:</span>
          <p className="leading-relaxed text-slate-300">
            {threatPattern}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-900/60">
          <span className="font-semibold text-red-400 block mb-1">AI Recommendation:</span>
          <p className="leading-relaxed text-slate-200">
            {recommendation}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-mono">{model}</span>
        <button
          onClick={() => onNavigate('ai')}
          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
        >
          View Model Performance <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
