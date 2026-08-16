import React, { useState, useEffect, useCallback } from 'react';
import riskService from '../services/riskService';
import Loader from '../components/common/Loader';
import { 
  AlertOctagon, 
  Gauge, 
  AlertTriangle, 
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  BarChart2,
  Search,
  Zap,
  ArrowRight
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const defaultFeatureImportance = [
  { feature: 'Mixer Inflow Ratio', importance: 44 },
  { feature: 'Peel Chain Fan-Out Velocity', importance: 28 },
  { feature: 'DEX Liquidity Volatility', importance: 16 },
  { feature: 'Account Age (< 14 Days)', importance: 12 }
];

const PRESET_WALLETS = [
  { label: 'Lazarus Exploit Origin (Critical)', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { label: 'Tornado Cash Pool (Mixer)', address: '0x47c031236e19d024b42f8ed678034d6731999999' },
  { label: 'Intermediate Relay Mule', address: '0x12d6a78b9012a3456789abcdef01234567890123' },
  { label: 'Binance CEX Deposit (Low Risk)', address: '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE' }
];

export default function RiskScoringView() {
  const [targetWallet, setTargetWallet] = useState('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  const [searchInput, setSearchInput] = useState('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  const [riskData, setRiskData] = useState(null);
  const [featuresData, setFeaturesData] = useState(defaultFeatureImportance);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRiskDetails = useCallback(async (walletAddr) => {
    if (!walletAddr) return;
    setLoading(true);
    setError(null);
    try {
      const res = await riskService.getRiskScore(walletAddr);
      const payload = res?.data || res;
      if (payload) {
        setRiskData(payload);
        if (payload.shapAttributions && Array.isArray(payload.shapAttributions)) {
          setFeaturesData(payload.shapAttributions.map(s => ({
            feature: s.feature,
            importance: Math.round((s.weight || 0) * 100)
          })));
        }
      }
    } catch (err) {
      console.warn('Risk API warning:', err.message);
      setError('Unable to fetch live risk score payload. Click Retry to reconnect.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRiskDetails(targetWallet);
  }, [fetchRiskDetails, targetWallet]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const clean = searchInput.trim();
    if (clean) {
      setTargetWallet(clean);
    }
  };

  const handleSelectPreset = (addr) => {
    setSearchInput(addr);
    setTargetWallet(addr);
  };

  const currentRiskScore = Math.round(riskData?.riskScore ?? 98.4);
  const isHighThreat = currentRiskScore >= 70;
  const threatLevel = isHighThreat ? 'CRITICAL' : currentRiskScore >= 40 ? 'MODERATE' : 'LOW';
  const confidence = `${(((riskData?.confidence ?? 0.984)) * 100).toFixed(1)}%`;

  if (loading && !riskData) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Deconstructing GraphSAGE Feature Importance & Threat Attribution..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert with Retry */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchRiskDetails(targetWallet)}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Assessment
          </button>
        </div>
      )}

      {/* Header & Wallet Search Toolbar */}
      <div className="glass-panel p-6 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-cyan-400" />
            AI Risk Scoring & Threat Feature Engine
          </h1>
          <p className="text-xs text-slate-400">
            Deconstruct automated GraphSAGE GNN metrics, ML confidence bounds, feature attribution weights, and cryptographic threat vectors.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter Target Ethereum Address (0x...) or Solana Pubkey to assess..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold font-['Space_Grotesk'] transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/30"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
            Assess Risk
          </button>
        </form>

        {/* Presets */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="text-[10px] uppercase font-mono text-slate-400">Quick Presets:</span>
          {PRESET_WALLETS.map((p) => (
            <button
              key={p.address}
              onClick={() => handleSelectPreset(p.address)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition border ${
                targetWallet.toLowerCase() === p.address.toLowerCase()
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                  : 'bg-slate-900/70 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Risk Gauge Dial */}
        <div className="lg:col-span-5 glass-panel p-6 flex flex-col items-center justify-between text-center space-y-6">
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-400" />
              Risk Meter Dial
            </span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
              isHighThreat 
                ? 'bg-red-950 text-red-400 border-red-800' 
                : currentRiskScore >= 40 
                ? 'bg-amber-950 text-amber-400 border-amber-800'
                : 'bg-emerald-950 text-emerald-400 border-emerald-800'
            }`}>
              {threatLevel} THREAT
            </span>
          </div>

          {/* Radial Gauge Simulator */}
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" stroke="#1F2937" strokeWidth="10" fill="transparent" />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="url(#gradientRisk)"
                strokeWidth="10"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * Math.min(100, Math.max(0, currentRiskScore))) / 100}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="gradientRisk" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#EF4444" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold font-['Space_Grotesk'] text-white">{currentRiskScore}</span>
              <span className="text-xs text-slate-400 uppercase font-mono mt-1">Out of 100</span>
              <span className={`text-[10px] font-semibold font-mono mt-1 ${isHighThreat ? 'text-red-400' : 'text-emerald-400'}`}>
                {riskData?.classification || (isHighThreat ? 'TORNADO_CASH_WASHER' : 'LEGITIMATE_WALLET')}
              </span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-left">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400">ML Confidence</span>
              <div className="text-sm font-bold text-cyan-400 mt-0.5">{confidence}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400">Model Version</span>
              <div className="text-sm font-mono text-purple-400 mt-0.5">{riskData?.modelName || 'GraphSAGE v4.2'}</div>
            </div>
          </div>
        </div>

        {/* Right Column: Key Risk Reasons */}
        <div className="lg:col-span-7 glass-panel p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            {isHighThreat ? <ShieldAlert className="w-4 h-4 text-red-400" /> : <ShieldCheck className="w-4 h-4 text-emerald-400" />}
            Top Automated Risk Attributions (SHAP)
          </h3>

          <div className="space-y-3">
            {riskData?.shapAttributions && riskData.shapAttributions.length > 0 ? (
              riskData.shapAttributions.map((attr, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`w-4 h-4 ${attr.impact === 'CRITICAL' ? 'text-red-400' : attr.impact === 'SAFE' ? 'text-emerald-400' : 'text-amber-400'}`} />
                      <span className="text-xs font-bold text-slate-200">{attr.feature}</span>
                    </div>
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                      attr.impact === 'CRITICAL' 
                        ? 'text-red-400 bg-red-950 border-red-800' 
                        : attr.impact === 'SAFE'
                        ? 'text-emerald-400 bg-emerald-950 border-emerald-800'
                        : 'text-amber-400 bg-amber-950 border-amber-800'
                    }`}>
                      {attr.impact} ({Math.round(attr.weight * 100)}%)
                    </span>
                  </div>
                  {attr.value && <p className="text-xs text-slate-400 pl-6 leading-relaxed">Evidence: {attr.value}</p>}
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-400 text-center">
                No risk factor attributions available for this address.
              </div>
            )}

            {riskData?.reasonGeneration && (
              <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-800/60 text-xs text-cyan-200">
                <strong className="block font-bold mb-1">Explainable AI Reasoning:</strong>
                <p className="text-slate-300 leading-relaxed">{riskData.reasonGeneration}</p>
              </div>
            )}

            {riskData?.recommendedAction && (
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs flex items-start gap-2.5">
                <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-200">Recommended Action:</span>
                  <p className="text-slate-400 mt-0.5">{riskData.recommendedAction}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feature Importance Chart */}
      <div className="glass-panel p-6">
        <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-4 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-cyan-400" />
          AI Feature Importance Attribution Weightings
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={featuresData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis type="number" stroke="#6B7280" fontSize={11} domain={[0, 100]} />
              <YAxis dataKey="feature" type="category" stroke="#9CA3AF" fontSize={11} width={220} />
              <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
              <Bar dataKey="importance" fill="#06B6D4" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
