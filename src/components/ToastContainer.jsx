import React from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const getStyles = () => {
          if (toast.type === 'critical' || toast.type === 'error') {
            return { bg: 'bg-red-950/90', border: 'border-red-500/80', icon: <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />, text: 'text-red-300' };
          }
          if (toast.type === 'warning' || toast.type === 'high') {
            return { bg: 'bg-amber-950/90', border: 'border-amber-500/80', icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />, text: 'text-amber-300' };
          }
          if (toast.type === 'success') {
            return { bg: 'bg-emerald-950/90', border: 'border-emerald-500/80', icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />, text: 'text-emerald-300' };
          }
          return { bg: 'bg-slate-900/90', border: 'border-cyan-500/80', icon: <Info className="w-5 h-5 text-cyan-400 shrink-0" />, text: 'text-cyan-300' };
        };

        const style = getStyles();

        return (
          <div
            key={toast.id}
            className={`p-4 rounded-xl border ${style.border} ${style.bg} backdrop-blur-md shadow-2xl pointer-events-auto flex items-start justify-between gap-3 animate-in slide-in-from-bottom-5 duration-300`}
          >
            <div className="flex items-start gap-3">
              {style.icon}
              <div>
                <h4 className={`text-xs font-bold font-['Space_Grotesk'] ${style.text}`}>{toast.title}</h4>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
                <span className="text-[9px] font-mono text-slate-400 mt-1 block">{toast.time || 'Just now'}</span>
              </div>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
