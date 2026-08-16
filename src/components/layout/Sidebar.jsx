import React from 'react';
import useAuth from '../../hooks/useAuth';
import { useLanguage } from '../../contexts/LanguageContext';
import { canAccessView, getDefaultRouteForRole, normalizeRole, ROLES } from '../../config/rbacConfig';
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
  BarChart2,
  Users,
  MessageSquare,
  Inbox
} from 'lucide-react';

export default function Sidebar({ activeView, setActiveView, isCollapsed, setIsCollapsed }) {
  const { user, userRole } = useAuth();
  const { t } = useLanguage();
  const currentRole = normalizeRole(userRole || user?.role);

  const allMenuItems = [
    { id: 'dashboard', icon: LayoutDashboard },
    { id: 'inbox', icon: Inbox, badge: 'Taskforce' },
    { id: 'management', icon: Users, badge: 'Admin IAM' },
    { id: 'explorer', icon: Blocks, badge: 'Multi-Chain' },
    { id: 'wallet', icon: Search },
    { id: 'transaction', icon: ArrowRightLeft },
    { id: 'graph', icon: GitMerge, badge: 'Interactive' },
    { id: 'risk', icon: AlertOctagon },
    { id: 'ai', icon: Cpu, badge: 'GraphSAGE' },
    { id: 'timeline', icon: Clock },
    { id: 'cases', icon: Briefcase },
    { id: 'evidence', icon: FolderLock },
    { id: 'reports', icon: FileText },
    { id: 'analytics', icon: BarChart2 },
    { id: 'monitor', icon: Radio },
    { id: 'audit', icon: FileCheck2 },
    { id: 'settings', icon: SettingsIcon },
    { id: 'profile', icon: User },
    { id: 'feedback', icon: MessageSquare }
  ];

  // Dynamic filter according to RBAC permissions: Only render authorized modules with zero gaps
  const filteredMenuItems = allMenuItems.filter(item => {
    return canAccessView(user, item.id);
  });

  const handleItemClick = (itemId) => {
    if (itemId === 'dashboard') {
      setActiveView(getDefaultRouteForRole(currentRole));
    } else {
      setActiveView(itemId);
    }
  };

  const isItemActive = (itemId) => {
    if (itemId === 'dashboard') {
      return activeView === 'dashboard' || activeView.includes('dashboard');
    }
    const cleanActive = String(activeView || '').replace(/^\//, '');
    return cleanActive === itemId;
  };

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
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 shadow-lg shadow-emerald-500/20 shrink-0">
              <Shield className="w-5 h-5 text-white absolute" />
              <Blocks className="w-3.5 h-3.5 text-emerald-200 translate-x-1 translate-y-1 opacity-90" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-tight text-white font-['Space_Grotesk'] leading-tight">
                  SENTINEL<span className="text-emerald-400">TRACE</span>
                </span>
                <span className="text-[10px] text-slate-400 tracking-wider uppercase font-mono">
                  {t('cryptoCrimeAI')}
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

        {/* Live Threat / System Engine Banner */}
        {!isCollapsed && (
          <div className="mx-3 my-3 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-medium text-slate-300">
                {currentRole === ROLES.ADMIN ? 'Platform Security Engine' : t('liveEngineActive')}
              </span>
            </div>
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-190px)]">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.id);
            const label = item.id === 'management' ? 'User Management' : t(item.id);
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                  active
                    ? 'bg-emerald-500/15 text-white border-l-4 border-emerald-500 border-t border-r border-b border-emerald-500/30 shadow-lg shadow-emerald-900/20 font-bold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
                title={label}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{label}</span>}
                </div>

                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                      active
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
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
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/40 space-y-2">
          <button
            onClick={() => setActiveView('profile')}
            className="w-full flex items-center justify-between hover:bg-slate-800/50 p-2 rounded-xl transition text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80'}
                alt={user?.name}
                className="w-8 h-8 rounded-lg object-cover border border-emerald-500/40 shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate">{user?.name || 'Authorized User'}</span>
                <span className="text-[10px] text-emerald-400 font-mono truncate">{currentRole}</span>
              </div>
            </div>
            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 shrink-0">
              {t('activeStatus')}
            </span>
          </button>
        </div>
      )}
    </aside>
  );
}
