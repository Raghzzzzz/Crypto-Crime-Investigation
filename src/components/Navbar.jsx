import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  Bot, 
  User, 
  ShieldCheck, 
  AlertTriangle, 
  Volume2,
  VolumeX,
  Check,
  X,
  ShieldAlert,
  Sun,
  Moon
} from 'lucide-react';

export default function Navbar({ onOpenSearchModal, onOpenAIAssistant, onTriggerToast, isSidebarCollapsed, themeMode, onToggleTheme }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Tornado Cash Inflow Flagged', text: '450 ETH transferred to target wallet 0x71C7...976F', time: '4 mins ago', severity: 'CRITICAL', read: false },
    { id: 2, title: 'Sanctioned Entity Match', text: 'OFAC Address matched in transaction block #21940112', time: '18 mins ago', severity: 'HIGH', read: false },
    { id: 3, title: 'GraphSAGE Retraining Complete', text: 'Model weights updated with 98.4% precision accuracy', time: '1 hour ago', severity: 'LOW', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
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
      className={`fixed top-0 right-0 h-16 bg-[#0B1220]/90 backdrop-blur-xl border-b border-slate-800/80 z-20 transition-all duration-300 flex items-center justify-between px-6 ${
        isSidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Global Search Input Button Trigger (Ctrl + K) */}
      <div className="relative w-full max-w-lg">
        <button
          onClick={onOpenSearchModal}
          className="w-full pl-10 pr-12 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-left text-xs text-slate-400 hover:border-slate-700 transition flex items-center justify-between group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition" />
            <span className="truncate">Universal Search: Wallet, TX Hash, Case ID, Investigator...</span>
          </div>
          <span className="hidden sm:inline text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            Ctrl + K
          </span>
        </button>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        {/* Dark/Light Theme Toggle */}
        <button
          onClick={() => onToggleTheme && onToggleTheme()}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          title={`Switch to ${themeMode === 'dark' ? 'Cyber Light' : 'Dark Navy'} Mode`}
        >
          {themeMode === 'light' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-cyan-400" />
          )}
        </button>

        {/* AI Cyber Assistant Trigger */}
        <button
          onClick={onOpenAIAssistant}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-medium shadow-md shadow-blue-900/40 transition hover:scale-[1.02]"
        >
          <Bot className="w-4 h-4 text-cyan-200" />
          <span className="hidden sm:inline">AI Assistant</span>
          <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse"></span>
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
            title="Real-Time Alert Center"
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
                  <span className="text-xs font-bold text-white font-['Space_Grotesk']">Real-Time Alert Center</span>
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
                    Mark All Read
                  </button>
                </div>
              </div>

              {/* Alert List */}
              <div className="space-y-2 max-h-72 overflow-y-auto">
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
            </div>
          )}
        </div>

        {/* Clearance Badge */}
        <div className="hidden md:flex items-center gap-2 pl-3 border-l border-slate-800">
          <div className="w-7 h-7 rounded-full bg-cyan-950 border border-cyan-700/50 flex items-center justify-center text-cyan-400 text-xs">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-200">INTERPOL Level-4</span>
            <span className="text-[9px] text-emerald-400 font-mono">Encrypted Node</span>
          </div>
        </div>
      </div>
    </header>
  );
}
