import React from 'react';
import { 
  Shield, 
  Blocks, 
  LayoutDashboard, 
  Search, 
  ArrowRightLeft, 
  GitMerge, 
  AlertOctagon, 
  Cpu, 
  Briefcase, 
  FolderLock, 
  FileCheck2, 
  FileText, 
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  Activity,
  Radio,
  Clock,
  User,
  BarChart2
} from 'lucide-react';

export default function Sidebar({ activeView, setActiveView, isCollapsed, setIsCollapsed }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'explorer', label: 'Blockchain Explorer', icon: Blocks, badge: 'Multi-Chain' },
    { id: 'wallet', label: 'Wallet Investigation', icon: Search },
    { id: 'transaction', label: 'Transaction Explorer', icon: ArrowRightLeft },
    { id: 'graph', label: 'Graph Analysis', icon: GitMerge, badge: 'Interactive' },
    { id: 'risk', label: 'Risk Scoring', icon: AlertOctagon },
    { id: 'ai', label: 'AI Detection & XAI', icon: Cpu, badge: 'GraphSAGE' },
    { id: 'monitor', label: 'Multi-Chain Monitor', icon: Radio },
    { id: 'timeline', label: 'Investigation Timeline', icon: Clock },
    { id: 'cases', label: 'Cases', icon: Briefcase },
    { id: 'evidence', label: 'Evidence Vault', icon: FolderLock },
    { id: 'audit', label: 'Audit Logs', icon: FileCheck2 },
    { id: 'profile', label: 'Investigator Profile', icon: User },
    { id: 'analytics', label: 'Investigator Analytics', icon: BarChart2 },
    { id: 'reports', label: 'Reports & Export', icon: FileText },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-[#090E17]/95 backdrop-blur-xl border-r border-slate-800/80 z-30 transition-all duration-300 flex flex-col justify-between ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div>
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20 shrink-0">
              <Shield className="w-5 h-5 text-white absolute" />
              <Blocks className="w-3.5 h-3.5 text-cyan-200 translate-x-1 translate-y-1 opacity-90" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-tight text-white font-['Space_Grotesk'] leading-tight">
                  SENTINEL<span className="text-cyan-400">TRACE</span>
                </span>
                <span className="text-[10px] text-slate-400 tracking-wider uppercase font-mono">
                  Crypto Crime AI
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-700 transition"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Live Threat Monitor Banner */}
        {!isCollapsed && (
          <div className="mx-3 my-3 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-medium text-slate-300">Live AI Engine Active</span>
            </div>
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="p-2 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-md shadow-blue-900/20 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
                title={item.label}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Agency Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-slate-800/80 bg-slate-900/40">
          <button
            onClick={() => setActiveView('profile')}
            className="w-full flex items-center gap-2.5 hover:bg-slate-800/50 p-1.5 rounded-xl transition text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/40 flex items-center justify-center font-semibold text-xs text-blue-300 shrink-0">
              FIU
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-white truncate">Agent S. Connor</span>
              <span className="text-[10px] text-slate-400 truncate">Lead Investigator</span>
            </div>
          </button>
        </div>
      )}
    </aside>
  );
}
