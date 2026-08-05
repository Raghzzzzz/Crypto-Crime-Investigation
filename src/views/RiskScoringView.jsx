import React, { useState, useEffect } from 'react';
import { aiModelMetrics } from '../data/mockData';
import riskService from '../services/riskService';
import Loader from '../components/common/Loader';
import { 
  AlertOctagon, 
  Gauge, 
  BrainCircuit, 
  CheckCircle2, 
  AlertTriangle, 
  BarChart2, 
  Percent, 
  ShieldAlert,
  RefreshCw 
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function RiskScoringView() {
  const [targetWallet, setTargetWallet] = useState('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  const [riskData, setRiskData] = useState(null);
  const [factorsData, setFactorsData] = useState(null);
  const [featuresData, setFeaturesData] = useState(aiModelMetrics.featureImportance);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRiskDetails = async (walletAddr) => {
    setLoading(true);
    setError(null);
    try {
      const [scoreRes, factorsRes, featuresRes] = await Promise.allSettled([
        riskService.getRiskScore(walletAddr),
        riskService.getRiskFactors(walletAddr),
        riskService.getFeatureImportance(walletAddr)
      ]);

      if (scoreRes.status === 'fulfilled' && scoreRes.value?.data) {
        setRiskData(scoreRes.value.data);
      }
      if (factorsRes.status === 'fulfilled' && factorsRes.value?.data) {
        setFactorsData(factorsRes.value.data);
      }
      if (featuresRes.status === 'fulfilled' && featuresRes.value?.data) {
        setFeaturesData(featuresRes.value.data);
      }
    } catch (err) {
      console.warn('Risk API warning:', err.message);
      setError('Unable to fetch live risk score payload. Displaying local AI model metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskDetails(targetWallet);
  }, []);

  const currentRiskScore = riskData?.riskScore || 98;
  const threatLevel = riskData?.threatLevel || 'CRITICAL';
  const confidence = riskData?.confidence || '97.8%';

  const fallbackFactors = [
    { title: 'Direct Interaction with Tornado Cash Pool', severity: 'CRITICAL', score: '+45 pts', desc: 'Wallet received 145 ETH from un-blinded zero-knowledge mixer address 0x12D6...B8Fc.' },
    { title: 'Rapid Hop Velocity (< 120s)', severity: 'HIGH', score: '+25 pts', desc: 'Outflow funds were instantly relayed across 3 secondary peel addresses within 2 minutes.' },
    { title: 'OFAC Sanctioned Entity Proximity', severity: 'HIGH', score: '+15 pts', desc: 'Graph distance is 1-hop away from OFAC Special Designated National List #SDN-992.' },
    { title: 'Priority Tip Gas Anomaly', severity: 'MEDIUM', score: '+9 pts', desc: 'Gas priority fee set at 500 Gwei (30x standard block median) to force flash-block inclusion.' },
  ];

  if (loading) {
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

      {/* Header */}
      <div className="glass-panel p-6">
        <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-2 flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-cyan-400" />
          AI Risk Scoring & Threat Feature Engine
        </h1>
        <p className="text-xs text-slate-400">
          Deconstruct automated risk metrics, ML confidence bounds, feature attribution weights, and cryptographic threat vectors.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Risk Gauge Dial */}
        <div className="lg:col-span-5 glass-panel p-6 flex flex-col items-center justify-between text-center space-y-6">
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-400" />
              Risk Meter Dial
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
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
                strokeDashoffset={264 - (264 * currentRiskScore) / 100}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="gradientRisk" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#EF4444" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold font-['Space_Grotesk'] text-white">{currentRiskScore}</span>
              <span className="text-xs text-slate-400 uppercase font-mono mt-1">Out of 100</span>
              <span className="text-[10px] text-red-400 font-semibold font-mono mt-1">Lazarus Group Match</span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-left">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400">ML Confidence</span>
              <div className="text-sm font-bold text-cyan-400 mt-0.5">{confidence}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400">Model Version</span>
              <div className="text-sm font-mono text-purple-400 mt-0.5">GraphSAGE v4.2</div>
            </div>
          </div>
        </div>

        {/* Right Column: Key Risk Reasons */}
        <div className="lg:col-span-7 glass-panel p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            Top Automated Risk Factors
          </h3>

          <div className="space-y-3">
            {factorsData ? factorsData.map((f, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-slate-200">{f.name || f.factor}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-800">
                    {f.weight || f.impact}
                  </span>
                </div>
              </div>
            )) : fallbackFactors.map((reason, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-slate-200">{reason.title}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-800">
                    {reason.score}
                  </span>
                </div>
                <p className="text-xs text-slate-400 pl-6 leading-relaxed">{reason.desc}</p>
              </div>
            ))}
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
              <YAxis dataKey="feature" type="category" stroke="#9CA3AF" fontSize={11} width={180} />
              <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
              <Bar dataKey="importance" fill="#06B6D4" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
