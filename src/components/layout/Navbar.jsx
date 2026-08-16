import React, { useState, useEffect, useCallback } from 'react';
import useAuth from '../../hooks/useAuth';
import { useLanguage } from '../../contexts/LanguageContext';
import inboxService from '../../services/inboxService';
import { 
  Search, 
  Bell, 
  Bot, 
  User, 
  AlertTriangle, 
  Volume2,
  VolumeX,
  X,
  ShieldAlert,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  Settings,
  Key,
  Inbox,
  ArrowRight
} from 'lucide-react';

export default function Navbar({ onOpenSearchModal, onOpenAIAssistant, onOpenChangePassword, onTriggerToast, isSidebarCollapsed, themeMode = 'dark', onToggleTheme, onNavigate }) {
  const { user, userRole, logout } = useAuth();
  const { t } = useLanguage();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [inboxUnread, setInboxUnread] = useState(0);
  const [inboxPreview, setInboxPreview] = useState([]);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Tornado Cash Inflow Flagged', text: '450 ETH transferred to target wallet 0x71C7...976F', time: '4 mins ago', severity: 'CRITICAL', read: false },
    { id: 2, title: 'Sanctioned Entity Match', text: 'OFAC Address matched in transaction block #21940112', time: '18 mins ago', severity: 'HIGH', read: false },
    { id: 3, title: 'GraphSAGE Retraining Complete', text: 'Model weights updated with 98.4% precision accuracy', time: '1 hour ago', severity: 'LOW', read: true },
  ]);

  const loadInboxCount = useCallback(async () => {
    if (userRole === 'ADMIN') return;
    try {
      const res = await inboxService.getInbox({ unreadOnly: 'true', limit: 5 });
      const payload = res?.data || res || {};
      const items = Array.isArray(payload.items) ? payload.items : (Array.isArray(payload) ? payload : []);
      setInboxPreview(items);
      setInboxUnread(typeof payload.unreadCount === 'number' ? payload.unreadCount : items.length);
    } catch {
      // Graceful fallback
    }
  }, [userRole]);

  useEffect(() => {
    loadInboxCount();
    const handleSync = () => loadInboxCount();
    window.addEventListener('sentinel-inbox-sync', handleSync);
    return () => window.removeEventListener('sentinel-inbox-sync', handleSync);
  }, [loadInboxCount]);

  const unreadCount = (notifications.filter(n => !n.read).length) + inboxUnread;

  const handleMarkAllRead = async () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    if (userRole !== 'ADMIN') {
      try {
        await inboxService.markAllAsRead();
        setInboxUnread(0);
      } catch {
        // noop
      }
    }
  };

  const handleDismiss = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const handleTestToast = () => {
    if (onTriggerToast) {
      onTriggerToast({
        id: Date.now(),
        type: 'critical',
        title: 'CRITICAL: High-Risk Transfer Flagged',
        message: 'Wallet 0x71C7... transferred 145 ETH into Tornado Cash Pool.',
        time: 'Just now'
      });
    }
  };

  return (
    <header
      className={`fixed top-0 right-0 h-[72px] bg-[#0B0F17]/94 backdrop-blur-xl border-b border-slate-800/80 z-20 transition-all duration-300 flex items-center justify-between px-6 ${
        isSidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Global Search Input Button Trigger (Ctrl + K) */}
      <div className="relative w-full max-w-lg">
        <button
          onClick={onOpenSearchModal}
          className="w-full h-11 pl-11 pr-12 rounded-xl bg-slate-900/90 border border-slate-800 text-left text-xs text-slate-400 hover:border-emerald-500/50 transition flex items-center justify-between group font-['Inter']"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition" />
            <span className="truncate text-xs font-normal">{t('universalSearch')}</span>
          </div>
          <span className="hidden sm:inline text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            Ctrl + K
          </span>
        </button>
      </div>

      {/* Action Controls with 16px Spacing */}
      <div className="flex items-center gap-4">
        {/* Theme Mode Toggle (Dark Navy / Enterprise Green Intelligence Light) */}
        <button
          onClick={() => onToggleTheme && onToggleTheme()}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          title={`Switch to ${themeMode === 'dark' ? 'Enterprise Green Intelligence Light' : 'Dark Navy'} Theme`}
        >
          {themeMode === 'light' ? (
            <Sun className="w-4 h-4 text-emerald-500" />
          ) : (
            <Moon className="w-4 h-4 text-cyan-400" />
          )}
        </button>

        {/* AI Cyber Assistant Trigger */}
        <button
          onClick={onOpenAIAssistant}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-medium shadow-md shadow-emerald-900/40 transition hover:scale-[1.02]"
        >
          <Bot className="w-4 h-4 text-emerald-200" />
          <span className="hidden sm:inline">{t('aiAssistant')}</span>
          <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
        </button>

        {/* Test Live Toast Alert Trigger Button */}
        <button
          onClick={handleTestToast}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-red-400 hover:bg-red-950/40 transition text-xs flex items-center gap-1"
          title="Simulate Real-Time Threat Toast"
        >
          <ShieldAlert className="w-4 h-4 text-red-400" />
        </button>

        {/* Real-Time Notifications Alert Center */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title={t('alertCenter')}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500"></span>
              </>
            )}
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#111827] border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white font-['Space_Grotesk']">{t('alertCenter')}</span>
                  {unreadCount > 0 && (
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
                      {unreadCount} Unread
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-1 text-slate-400 hover:text-white"
                    title={soundEnabled ? 'Alert Sound Enabled' : 'Alert Sound Muted'}
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
                  </button>
                  <button onClick={handleMarkAllRead} className="text-[10px] text-cyan-400 hover:underline font-mono">
                    {t('markAllRead')}
                  </button>
                </div>
              </div>

              {/* Alert List */}
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {/* Inbox Unread Invitations Preview */}
                {inboxPreview.length > 0 && userRole !== 'ADMIN' && (
                  <div className="pb-2 mb-2 border-b border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Inbox className="w-3 h-3" /> Case Invitations & Requests
                    </span>
                    {inboxPreview.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setShowNotifications(false);
                          if (onNavigate) onNavigate('inbox');
                        }}
                        className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/80 hover:border-cyan-500 cursor-pointer text-xs transition"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-white mb-0.5">
                          <span className="text-cyan-300 font-mono">{item.caseNumber || 'CASE'}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-900 text-cyan-200">
                            {item.priority || 'CRITICAL'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 truncate">{item.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border text-xs transition relative ${
                      item.severity === 'CRITICAL'
                        ? 'bg-red-950/40 border-red-900/60'
                        : item.severity === 'HIGH'
                        ? 'bg-amber-950/40 border-amber-900/60'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-bold flex items-center gap-1 ${
                        item.severity === 'CRITICAL' ? 'text-red-400' : item.severity === 'HIGH' ? 'text-amber-400' : 'text-slate-200'
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {item.title}
                      </span>
                      <button onClick={() => handleDismiss(item.id)} className="text-slate-500 hover:text-white">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.text}</p>
                    <span className="text-[9px] text-slate-500 mt-1 block font-mono">{item.time}</span>
                  </div>
                ))}
              </div>

              {/* View Full Inbox Action */}
              {userRole !== 'ADMIN' && (
                <div className="pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      if (onNavigate) onNavigate('inbox');
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-cyan-950/60 border border-slate-800 hover:border-cyan-700 text-cyan-400 text-xs font-semibold font-mono transition flex items-center justify-center gap-1.5"
                  >
                    <Inbox className="w-3.5 h-3.5" /> Open Investigation Inbox <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 transition text-xs"
          >
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80'}
              alt={user?.name}
              className="w-7 h-7 rounded-lg object-cover border border-cyan-500/40 shrink-0"
            />
            <div className="hidden sm:flex flex-col text-left">
              <span className="font-bold text-white leading-none">{user?.name || 'Sarah Connor'}</span>
              <span className="text-[9px] text-cyan-400 font-mono mt-0.5">{userRole || 'ADMIN'}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3 text-xs">
              {/* User Header Details */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="font-bold text-white text-sm">{user?.name || 'Sarah Connor'}</div>
                <div className="text-[10px] font-mono text-cyan-400 font-bold">{userRole || 'ADMIN'}</div>
                <div className="text-[11px] text-slate-400">{user?.department || 'Federal Cyber Command'}</div>
                <div className="text-[10px] text-slate-500 font-mono">{user?.email || 'admin@sentineltrace.ai'}</div>
              </div>

              {/* Action Menu Items */}
              <div className="space-y-1 font-medium">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onNavigate) onNavigate('profile');
                  }}
                  className="w-full p-2 rounded-xl text-left hover:bg-slate-800/80 text-slate-200 transition flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-cyan-400" /> {t('myProfile')}
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onNavigate) onNavigate('settings');
                  }}
                  className="w-full p-2 rounded-xl text-left hover:bg-slate-800/80 text-slate-200 transition flex items-center gap-2"
                >
                  <Settings className="w-4 h-4 text-blue-400" /> {t('accountSettings')}
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onOpenChangePassword) onOpenChangePassword();
                  }}
                  className="w-full p-2 rounded-xl text-left hover:bg-slate-800/80 text-slate-200 transition flex items-center gap-2"
                >
                  <Key className="w-4 h-4 text-amber-400" /> {t('changePassword')}
                </button>
              </div>

              {/* Logout Button */}
              <div className="pt-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full p-2 rounded-xl bg-red-950/60 hover:bg-red-900/80 text-red-400 text-xs font-bold font-mono transition flex items-center justify-center gap-2 border border-red-900/60"
                >
                  <LogOut className="w-4 h-4" /> {t('terminateSession')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
