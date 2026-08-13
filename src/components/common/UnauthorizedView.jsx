import React from 'react';
import useAuth from '../../hooks/useAuth';
import { ROLE_INFO, getDefaultRouteForRole } from '../../config/rbacConfig';
import { ShieldAlert, Lock, ArrowLeft, Shield, AlertTriangle } from 'lucide-react';

export default function UnauthorizedView({ onNavigate, attemptedResource = 'Investigative Module' }) {
  const { user, userRole } = useAuth();
  const roleMeta = ROLE_INFO[userRole] || ROLE_INFO.ADMIN;

  const isAdministrator = userRole === 'ADMIN';

  const handleReturn = () => {
    const defaultRoute = getDefaultRouteForRole(userRole);
    if (onNavigate) {
      onNavigate(defaultRoute);
    } else {
      window.history.back();
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-xl w-full glass-panel p-8 sm:p-10 border border-red-900/40 rounded-2xl shadow-2xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-red-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-amber-600/10 blur-3xl pointer-events-none" />

        {/* Header Icon & Title */}
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3.5 rounded-2xl bg-red-950/80 text-red-400 border border-red-800/80 shadow-lg shadow-red-950/40 shrink-0">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-mono text-red-400 tracking-wider uppercase font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Zero Trust Access Control Enforcement
            </span>
            <h1 className="text-2xl font-bold text-white font-['Space_Grotesk'] leading-tight">
              Access Restricted
            </h1>
          </div>
        </div>

        {/* Specific Reason */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 mb-6 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Security Clearance Insufficient</span>
          </div>
          <p className="text-slate-400 leading-relaxed font-sans">
            {isAdministrator
              ? "You do not have permission to access investigative resources. Platform Administrators manage infrastructure, user provisioning, and platform security only, and are strictly prohibited from accessing confidential case evidence or blockchain investigation tools."
              : `Your current clearance role does not possess the requisite operational permission to inspect or execute actions within ${attemptedResource}.`}
          </p>
        </div>

        {/* Current Credentials Roster Box */}
        <div className="grid grid-cols-2 gap-3 mb-6 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block mb-0.5">Authenticated Identity</span>
            <strong className="text-white font-sans truncate block">{user?.name || 'Authorized Personnel'}</strong>
            <span className="text-[10px] text-cyan-400">{user?.employeeId || 'ADM-001'}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block mb-0.5">Assigned Security Clearance</span>
            <strong className="text-emerald-400 block">{roleMeta.name}</strong>
            <span className="text-[10px] text-slate-400 font-sans">{user?.agency || 'INTERPOL'}</span>
          </div>
        </div>

        {/* Return Button */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
          <span className="text-[11px] font-mono text-slate-400">
            Audit Event Ref: <strong className="text-slate-300">SEC-BLOCKED-{Date.now().toString().slice(-6)}</strong>
          </span>

          <button
            onClick={handleReturn}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition flex items-center gap-2 border border-slate-700 hover:border-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
