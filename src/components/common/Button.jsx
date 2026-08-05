import React from 'react';

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const baseStyle = 'px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2';
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white shadow-lg shadow-blue-900/30',
    secondary: 'bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200',
    danger: 'bg-red-950 border border-red-800 text-red-400 hover:bg-red-900'
  };

  return (
    <button className={`${baseStyle} ${variants[variant] || variants.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}
