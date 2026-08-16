import React from 'react';
import useAuth from '../hooks/useAuth';
import { 
  Award, 
  TrendingUp
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const defaultPerformanceHistory = [
  { month: 'Jan', recovered: 4.2, solved: 3 },
  { month: 'Feb', recovered: 8.5, solved: 5 },
  { month: 'Mar', recovered: 12.0, solved: 7 },
  { month: 'Apr', recovered: 19.4, solved: 11 },
  { month: 'May', recovered: 24.8, solved: 14 },
  { month: 'Jun', recovered: 32.1, solved: 19 }
];

export default function InvestigatorProfileView() {
  const { user } = useAuth();

  const name = user?.name || 'Agent Sarah Connor';
  const role = user?.role || 'ADMIN';
  const department = user?.department || 'Federal Cyber Command';
  const agency = user?.agency || 'INTERPOL';
  const email = user?.email || 'admin@sentineltrace.ai';
  const avatar = user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80';
  const badgeNumber = user?.badgeNumber || 'INT-4581';

  return (
    <div className="space-y-6 pb-12">
      {/* Header Identity Banner */}
      <div className="glass-panel p-6 border-cyan-500/30 bg-gradient-to-r from-slate-900 via-[#111827] to-blue-950/50">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={avatar}
              alt={name}
              className="w-20 h-20 rounded-2xl border-2 border-cyan-400 object-cover shadow-xl shadow-cyan-500/10"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  {role}
                </span>
                <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Badge: {badgeNumber}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white font-['Space_Grotesk']">{name}</h1>
              <p className="text-xs text-slate-300">{department} • {agency}</p>
              <span className="text-[11px] font-mono text-cyan-400 mt-1 block">{email}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400">Assigned Cases</span>
              <div className="text-lg font-bold text-white font-['Space_Grotesk'] mt-0.5">14</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400">Solved Cases</span>
              <div className="text-lg font-bold text-emerald-400 font-['Space_Grotesk'] mt-0.5">11</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400">Recovered Assets</span>
              <div className="text-lg font-bold text-cyan-400 font-['Space_Grotesk'] mt-0.5">$24.8M</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400">AI Reports</span>
              <div className="text-lg font-bold text-purple-400 font-['Space_Grotesk'] mt-0.5">19</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Performance Graph & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Performance Line Chart */}
        <div className="lg:col-span-8 glass-panel p-6">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            Monthly Seizure & Asset Recovery Velocity ($M USD)
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={defaultPerformanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={11} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
                <Line type="monotone" dataKey="recovered" stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="solved" stroke="#22C55E" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Badges & Clearance */}
        <div className="lg:col-span-4 glass-panel p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Earned Cyber Investigator Badges
          </h3>

          <div className="space-y-3">
            {[
              { name: 'GraphSAGE GNN Specialist', desc: 'Topological peeling chain classification', level: 'LEVEL 4' },
              { name: 'Tornado Cash Tracer', desc: 'Multi-hop anonymity pool unmasking', level: 'LEVEL 5' },
              { name: 'Court Evidence Seal', desc: 'FIPS 180-4 SHA-256 verified custody chain', level: 'MASTER' }
            ].map((b, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-white">{b.name}</div>
                  <div className="text-[10px] text-slate-400">{b.desc}</div>
                </div>
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                  {b.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
