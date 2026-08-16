import React from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 space-y-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-4 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-start justify-between gap-3 animate-in slide-in-from-bottom-5 duration-300 ${
            toast.type === 'critical' || toast.type === 'danger'
              ? 'bg-red-950/90 border-red-800 text-white toast-critical'
              : toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-800 text-white toast-success'
              : 'bg-slate-900/90 border-slate-800 text-slate-100 toast-default'
          }`}
        >
          <div className="flex items-start gap-3">
            {toast.type === 'critical' || toast.type === 'danger' ? (
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-pulse" />
            ) : toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            )}

            <div>
              <h4 className="text-xs font-bold font-['Space_Grotesk'] leading-tight">
                {toast.title}
              </h4>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                {toast.message}
              </p>
              {toast.time && (
                <span className="text-[9px] font-mono text-slate-400 mt-1 block">
                  {toast.time}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => onDismiss(toast.id)}
            className="text-slate-400 hover:text-white transition p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
