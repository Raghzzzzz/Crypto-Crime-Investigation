import React, { useState, useEffect, useMemo } from 'react';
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
import graphService from '../../services/graphService';
import DashboardCards from './DashboardCards';
import DashboardFilters from './DashboardFilters';
import DashboardGraph from './DashboardGraph';
import DashboardBriefing from './DashboardBriefing';
import DashboardCases from './DashboardCases';
import DashboardSystemAdmin from './DashboardSystemAdmin';
import Loader from '../../components/common/Loader';
import useAuth from '../../hooks/useAuth';
import { normalizeRole, ROLES } from '../../config/rbacConfig';

const defaultRiskDist = [
  { name: 'Critical (80-100)', value: 18, color: '#EF4444' },
  { name: 'High (60-79)', value: 27, color: '#F97316' },
  { name: 'Moderate (40-59)', value: 33, color: '#EAB308' },
  { name: 'Low (0-39)', value: 22, color: '#10B981' }
];

function InvestigatorDashboardContent({ onNavigate, currentRole }) {
  // Advanced Filters State
  const [selectedChain, setSelectedChain] = useState('ALL');
  const [selectedRisk, setSelectedRisk] = useState('ALL');

  // Backend API Integration State
  const [statsData, setStatsData] = useState(null);
  const [riskDistData, setRiskDistData] = useState(defaultRiskDist);
  const [briefingData, setBriefingData] = useState(null);
  const [graphNodes, setGraphNodes] = useState([]);
  const [graphEdges, setGraphEdges] = useState([]);
  const [topWallets, setTopWallets] = useState([
    { address: '0x71C7...976F', score: 98, category: 'Mixer Depositor', balance: '145.5 ETH' },
    { address: '0x12D6...44AA', score: 92, category: 'Sanction Match', balance: '89.2 ETH' },
    { address: '0x3344...1122', score: 85, category: 'Peel Chain Mule', balance: '32.1 ETH' }
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isSenior = currentRole === ROLES.SENIOR_INVESTIGATOR;
  const isJunior = currentRole === ROLES.JUNIOR_INVESTIGATOR;
  const isAnalyst = currentRole === ROLES.ANALYST;

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, briefingRes, graphRes] = await Promise.allSettled([
        dashboardService.getStats(),
        dashboardService.getBriefing(),
        graphService.getGraph()
      ]);

      if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
        setStatsData(statsRes.value.data.stats || statsRes.value.data);
        if (statsRes.value.data.riskDistribution) {
          setRiskDistData(statsRes.value.data.riskDistribution);
        }
      }

      if (briefingRes.status === 'fulfilled' && briefingRes.value?.data) {
        setBriefingData(briefingRes.value.data);
      }

      if (graphRes.status === 'fulfilled' && graphRes.value?.data) {
        const data = graphRes.value.data;
        if (data.nodes) setGraphNodes(data.nodes);
        if (data.edges) setGraphEdges(data.edges);
      }
    } catch (err) {
      console.warn('Dashboard API error:', err.message);
      setError('Unable to fetch live backend telemetry. Click Retry to reconnect.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const filteredNodes = useMemo(() => {
    if (!graphNodes || graphNodes.length === 0) return [];
    return graphNodes.filter((node) => {
      const nodeChain = node.data?.chain || '';
      const nodeRisk = node.data?.riskCategory || '';
      const matchChain = selectedChain === 'ALL' || nodeChain.toUpperCase().includes(selectedChain);
      const matchRisk = selectedRisk === 'ALL' || nodeRisk === selectedRisk;
      return matchChain && matchRisk;
    });
  }, [graphNodes, selectedChain, selectedRisk]);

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
    ? 'AI Threat Intelligence & Graph Analytics' 
    : 'Executive Intelligence & Asset Recovery Center';

  const roleBadge = isSenior 
    ? { label: 'SENIOR INVESTIGATOR TIER-3', color: 'bg-emerald-950 text-emerald-300 border-emerald-800' }
    : isJunior
    ? { label: 'JUNIOR AGENT TIER-2', color: 'bg-blue-950 text-blue-300 border-blue-800' }
    : isAnalyst
    ? { label: 'AI THREAT ANALYST', color: 'bg-purple-950 text-purple-300 border-purple-800' }
    : { label: 'GOVERNMENT FIU TASKFORCE', color: 'bg-cyan-950 text-cyan-300 border-cyan-800' };

  return (
    <div className="space-y-6 pb-12">
      {/* Real-time Connection & API Error Banner */}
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

      {/* Header Section */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded border font-semibold ${roleBadge.color}`}>
              {roleBadge.label}
            </span>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              LIVE BLOCKSTREAM ACTIVE
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
            {dashboardTitle}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time decentralized ledger forensics, peer clustering, and GraphSAGE neural laundering detection.
          </p>
        </div>

        {/* Action Header Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboard}
            className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 transition"
            title="Refresh Live Telemetry"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => onNavigate('explorer')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 flex items-center gap-2 transition hover:scale-[1.02]"
          >
            <Search className="w-4 h-4" />
            Inspect Block Stream
          </button>
        </div>
      </div>

      {/* 4 Interactive KPI Cards */}
      <DashboardCards stats={statsData} onNavigate={onNavigate} />

      {/* Main Grid: Graph + Threat Feed + Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Interactive Topology Graph & Controls */}
        <div className="lg:col-span-8 space-y-6">
          {/* Filter Bar */}
          <DashboardFilters
            selectedChain={selectedChain}
            setSelectedChain={setSelectedChain}
            selectedRisk={selectedRisk}
            setSelectedRisk={setSelectedRisk}
          />

          {/* High-Risk Graph Topology Panel */}
          <DashboardGraph
            nodes={filteredNodes}
            edges={graphEdges}
            onNavigate={onNavigate}
          />
        </div>

        {/* Right 4 Cols: Executive Briefing & Live Threat Radar */}
        <div className="lg:col-span-4 space-y-6">
          <DashboardBriefing
            briefing={briefingData}
            onNavigate={onNavigate}
          />

          {/* Risk Severity Donut Chart */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-white font-['Space_Grotesk']">
                Global Threat Distribution
              </span>
              <span className="text-[10px] font-mono text-cyan-400">924 Total Targets</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {riskDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#0B0F17" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#090E17',
                      borderColor: '#1E293B',
                      borderRadius: '12px',
                      fontSize: '11px',
                      color: '#fff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-2">
              {riskDistData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-slate-400">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name.split(' ')[0]}: {item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Active Case Dockets & High-Risk Monitored Wallets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Active Case Dockets */}
        <div className="lg:col-span-7">
          <DashboardCases onNavigate={onNavigate} />
        </div>

        {/* Right 5 Cols: High-Risk Monitored Wallets Table */}
        <div className="lg:col-span-5 glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold text-white font-['Space_Grotesk'] flex items-center gap-1.5">
              <FolderLock className="w-4 h-4 text-red-400" />
              High-Risk Monitored Wallets
            </h3>
            <button
              onClick={() => onNavigate('wallet')}
              className="text-[10px] text-cyan-400 hover:underline font-mono flex items-center gap-0.5"
            >
              All Wallets <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {topWallets.map((w, idx) => (
              <div
                key={idx}
                onClick={() => onNavigate('wallet')}
                className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition cursor-pointer flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-white block">{w.address}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{w.category}</span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 block">
                    Score {w.score}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{w.balance}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage({ onNavigate, roleView }) {
  const { user, userRole } = useAuth();
  const currentRole = normalizeRole(userRole || user?.role);

  // If Admin role, render dedicated Infrastructure & System Governance Dashboard
  if (currentRole === ROLES.ADMIN || roleView === 'admin/dashboard' || roleView === 'admin-dashboard') {
    return <DashboardSystemAdmin onNavigate={onNavigate} />;
  }

  return <InvestigatorDashboardContent onNavigate={onNavigate} roleView={roleView} currentRole={currentRole} />;
}

