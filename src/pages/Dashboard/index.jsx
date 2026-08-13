import React, { useState, useEffect, useMemo } from 'react';
import { 
  graphNodesData, 
  graphEdgesData, 
  riskDistribution as fallbackRiskDist, 
  topRiskWallets 
} from '../../data/mockData';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { 
  FileText, 
  BrainCircuit, 
  AlertTriangle, 
  ChevronRight, 
  Search,
  RefreshCw,
  Cpu,
  FolderLock,
  Blocks
} from 'lucide-react';

import dashboardService from '../../services/dashboardService';
import DashboardCards from './DashboardCards';
import DashboardFilters from './DashboardFilters';
import DashboardGraph from './DashboardGraph';
import DashboardBriefing from './DashboardBriefing';
import DashboardCases from './DashboardCases';
import DashboardSystemAdmin from './DashboardSystemAdmin';
import Loader from '../../components/common/Loader';
import useAuth from '../../hooks/useAuth';
import { normalizeRole, ROLES } from '../../config/rbacConfig';

export default function DashboardPage({ onNavigate, roleView }) {
  const { user, userRole } = useAuth();
  const currentRole = normalizeRole(userRole || user?.role);

  // If Admin role, render dedicated Infrastructure & System Governance Dashboard
  if (currentRole === ROLES.ADMIN || roleView === 'admin/dashboard' || roleView === 'admin-dashboard') {
    return <DashboardSystemAdmin onNavigate={onNavigate} />;
  }

  // Advanced Filters State (Simplified to 2 filters)
  const [selectedChain, setSelectedChain] = useState('ALL');
  const [selectedRisk, setSelectedRisk] = useState('ALL');

  // Backend API Integration State
  const [statsData, setStatsData] = useState(null);
  const [riskDistData, setRiskDistData] = useState(fallbackRiskDist);
  const [briefingData, setBriefingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isSenior = currentRole === ROLES.SENIOR_INVESTIGATOR;
  const isJunior = currentRole === ROLES.JUNIOR_INVESTIGATOR;
  const isAnalyst = currentRole === ROLES.ANALYST;

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, briefingRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getBriefing()
      ]);

      if (statsRes && statsRes.data) {
        setStatsData(statsRes.data.stats);
        if (statsRes.data.riskDistribution) {
          setRiskDistData(statsRes.data.riskDistribution);
        }
      }

      if (briefingRes && briefingRes.data) {
        setBriefingData(briefingRes.data);
      }
    } catch (err) {
      console.warn('Dashboard API failed, loading robust fallbacks:', err.message);
      setError('Unable to fetch live backend telemetry. Retrying connection...');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const filteredNodes = useMemo(() => {
    return graphNodesData.filter((node) => {
      const matchChain = selectedChain === 'ALL' || node.data.chain.toUpperCase().includes(selectedChain);
      const matchRisk = selectedRisk === 'ALL' || node.data.riskCategory === selectedRisk;
      return matchChain && matchRisk;
    });
  }, [selectedChain, selectedRisk]);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Connecting to SentinelTrace Core API & Aggregating Multi-Chain Telemetry..." />
      </div>
    );
  }

  // Role-customized Titles & Badges
  const dashboardTitle = isJunior 
    ? 'Field Forensics & Investigation Command' 
    : isAnalyst 
    ? 'Threat Intelligence & Analytics Command' 
    : 'Cybercrime Command Center';

  const badgeText = isJunior 
    ? 'FIELD FORENSICS ACTIVE' 
    : isAnalyst 
    ? 'AI THREAT LAB ACTIVE' 
    : 'DEFCON 2 THREAT LEVEL';

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert Bar with Retry */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchDashboard}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Connection
          </button>
        </div>
      )}

      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Space_Grotesk'] tracking-tight flex items-center gap-3">
            {dashboardTitle}
            <span className="text-xs font-mono font-normal px-2.5 py-1 rounded-lg bg-red-950/80 text-red-400 border border-red-800/80 glow-red">
              {badgeText}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isJunior
              ? 'Operational field docket, evidence tracking, and target wallet inspection.'
              : isAnalyst
              ? 'High-dimensional GraphSAGE GNN detection, ML anomaly profiling, and intelligence reporting.'
              : 'Executive Cryptocurrency Crime & High-Risk Wallet Intelligence Dashboard'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(isSenior || isAnalyst) && (
            <button
              onClick={() => onNavigate('reports')}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-200 transition flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              Generate FIU Report
            </button>
          )}

          {(isSenior || isAnalyst) && (
            <button
              onClick={() => onNavigate('graph')}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
            >
              <BrainCircuit className="w-4 h-4 text-cyan-200" />
              Open Graph Analysis →
            </button>
          )}

          {isJunior && (
            <button
              onClick={() => onNavigate('evidence')}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
            >
              <FolderLock className="w-4 h-4 text-cyan-200" />
              Upload Court Evidence →
            </button>
          )}
        </div>
      </div>

      {/* 8 Top Executive KPI Statistics Cards */}
      <DashboardCards statsData={statsData} />

      {/* Simplified Filters (Chain & Risk Level) */}
      <DashboardFilters
        selectedChain={selectedChain}
        setSelectedChain={setSelectedChain}
        selectedRisk={selectedRisk}
        setSelectedRisk={setSelectedRisk}
      />

      {/* 3-Column Core Grid: Risk Distribution | Mini Graph Preview | Top Risk Wallets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Risk Distribution Donut */}
        <div className="lg:col-span-3 glass-panel p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white font-['Space_Grotesk']">Risk Distribution</h3>
              <span className="text-[10px] text-slate-400 font-mono">1.4M Wallets</span>
            </div>
            <div className="h-52 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistData}
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {riskDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', borderRadius: '8px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-white font-['Space_Grotesk']">
                  {statsData?.avgRiskScore || '68.4'}
                </span>
                <span className="text-[9px] text-slate-400 uppercase font-mono">Avg Score</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t border-slate-800">
            {riskDistData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-slate-300">{item.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Compact Mini Graph Preview Card */}
        <div className="lg:col-span-6">
          <DashboardGraph
            filteredNodes={filteredNodes}
            graphEdgesData={graphEdgesData}
            onNavigate={onNavigate}
          />
        </div>

        {/* Right Panel: Top Risk Wallets */}
        <div className="lg:col-span-3 glass-panel p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Top Risk Wallets
              </h3>
              <span className="text-[10px] text-red-400 font-mono px-2 py-0.5 rounded bg-red-950 border border-red-800">
                CRITICAL
              </span>
            </div>
            <div className="space-y-2.5">
              {topRiskWallets.map((w, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-red-900/50 transition">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-semibold text-slate-200">{w.address}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-mono">
                      {w.score}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span>{w.category}</span>
                    <span className="font-semibold text-slate-300">{w.balance}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {(isSenior || isJunior) && (
            <button
              onClick={() => onNavigate('wallet')}
              className="w-full mt-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition flex items-center justify-center gap-1"
            >
              Inspect Target Wallet <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {isAnalyst && (
            <button
              onClick={() => onNavigate('risk')}
              className="w-full mt-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-purple-400 hover:text-purple-300 transition flex items-center justify-center gap-1"
            >
              Risk Assessment Scoring <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* AI Automated Intelligence Briefing Card */}
      <DashboardBriefing briefingData={briefingData} onNavigate={onNavigate} />

      {/* Recent Active Cases Table */}
      {(isSenior || isJunior) && (
        <DashboardCases onNavigate={onNavigate} />
      )}

      {/* Quick Action Navigation Bar */}
      <div className="glass-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white font-['Space_Grotesk']">
            {isJunior ? 'Field Operations Quick Suite' : isAnalyst ? 'Threat Analytics Quick Suite' : 'Investigator Quick Action Suite'}
          </h3>
          <p className="text-xs text-slate-400">
            {isJunior
              ? 'Launch wallet investigation, inspect multi-chain dockets, or upload verified exhibits.'
              : isAnalyst
              ? 'Run GraphSAGE neural clustering, classify mixer patterns, or compile intelligence briefings.'
              : 'Launch specialized cyber investigation tools or generate court evidence bundles.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {(isSenior || isAnalyst) && (
            <button
              onClick={() => onNavigate('reports')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              Generate FIU Report
            </button>
          )}

          {(isSenior || isAnalyst) && (
            <button
              onClick={() => onNavigate('graph')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
            >
              <BrainCircuit className="w-4 h-4 text-cyan-200" />
              Open Graph Analysis
            </button>
          )}

          {(isSenior || isJunior) && (
            <button
              onClick={() => onNavigate('wallet')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-cyan-900/30"
            >
              <Search className="w-4 h-4" />
              Start Investigation
            </button>
          )}

          {isJunior && (
            <button
              onClick={() => onNavigate('evidence')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
            >
              <FolderLock className="w-4 h-4 text-cyan-200" />
              Evidence Vault
            </button>
          )}

          {isAnalyst && (
            <button
              onClick={() => onNavigate('ai')}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-purple-900/30"
            >
              <Cpu className="w-4 h-4" />
              AI Anomaly Detection
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
