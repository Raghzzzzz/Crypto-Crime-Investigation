import React from 'react';
import { timelineEventsData } from '../data/mockData';
import { 
  Clock, 
  ShieldAlert, 
  ArrowRightLeft, 
  FolderLock, 
  AlertTriangle, 
  Briefcase, 
  FileCheck 
} from 'lucide-react';

export default function TimelineView() {
  const getIcon = (type) => {
    switch (type) {
      case 'Wallet Flagged': return <ShieldAlert className="w-4 h-4 text-red-400" />;
      case 'Transaction Detected': return <ArrowRightLeft className="w-4 h-4 text-cyan-400" />;
      case 'Evidence Added': return <FolderLock className="w-4 h-4 text-purple-400" />;
      case 'Risk Score Updated': return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'Case Assigned': return <Briefcase className="w-4 h-4 text-blue-400" />;
      case 'Court Export': return <FileCheck className="w-4 h-4 text-emerald-400" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="glass-panel p-6">
        <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
          <Clock className="w-5 h-5 text-cyan-400" />
          Chronological Forensic Investigation Timeline
        </h1>
        <p className="text-xs text-slate-400">
          Animated forensic event sequence tracking target wallet flags, transfer hops, zero-knowledge evidence uploads, and legal court exports.
        </p>
      </div>

      {/* Vertical Animated Timeline */}
      <div className="glass-panel p-8 relative">
        {/* Central Connecting Line */}
        <div className="absolute left-10 md:left-1/2 top-10 bottom-10 w-0.5 bg-gradient-to-b from-blue-500 via-cyan-500 to-emerald-500 transform md:-translate-x-1/2 opacity-40"></div>

        <div className="space-y-8 relative">
          {timelineEventsData.map((ev, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div
                key={ev.id}
                className={`flex flex-col md:flex-row items-start md:items-center ${
                  isEven ? 'md:flex-row-reverse' : ''
                } gap-6`}
              >
                {/* Event Card Content */}
                <div className="w-full md:w-1/2 pl-14 md:pl-0">
                  <div className={`p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 transition space-y-2 ${
                    isEven ? 'md:text-right' : 'md:text-left'
                  }`}>
                    <div className={`flex items-center gap-2 ${isEven ? 'md:justify-end' : 'md:justify-start'}`}>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                        {ev.type}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{ev.date}</span>
                    </div>

                    <h3 className="text-sm font-bold text-white font-['Space_Grotesk']">{ev.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{ev.desc}</p>

                    <div className="text-[10px] text-slate-500 font-mono pt-2 border-t border-slate-800/80">
                      Actor: <span className="text-cyan-400">{ev.user}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline Center Node Badge */}
                <div className="absolute left-6 md:left-1/2 transform -translate-x-1/2 w-9 h-9 rounded-xl bg-slate-950 border-2 border-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0 z-10">
                  {getIcon(ev.type)}
                </div>

                {/* Spacer for 2-column balance */}
                <div className="hidden md:block w-1/2"></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
