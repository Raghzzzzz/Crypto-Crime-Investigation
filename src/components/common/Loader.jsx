import React from 'react';
import { Cpu } from 'lucide-react';

export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono p-4 justify-center">
      <Cpu className="w-4 h-4 animate-spin" />
      <span>{text}</span>
    </div>
  );
}
