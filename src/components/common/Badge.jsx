import React from 'react';

export default function Badge({ children, variant = 'info', className = '' }) {
  const variants = {
    critical: 'bg-red-950 text-red-400 border border-red-800',
    high: 'bg-amber-950 text-amber-400 border border-amber-800',
    safe: 'bg-emerald-950 text-emerald-400 border border-emerald-800',
    info: 'bg-cyan-950 text-cyan-400 border border-cyan-800'
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${variants[variant] || variants.info} ${className}`}>
      {children}
    </span>
  );
}
