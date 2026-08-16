import React, { useState } from 'react';
import useAuth from '../hooks/useAuth';
import authService from '../services/authService';
import { 
  Shield, 
  Blocks, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Check, 
  AlertTriangle,
  Cpu,
  ShieldCheck,
  Zap,
  UserCheck,
  Key
} from 'lucide-react';

import { getDefaultRouteForRole } from '../config/rbacConfig';

const DEMO_ACCOUNTS = [
  {
    roleKey: 'SENIOR_INVESTIGATOR',
    roleLabel: 'Lead Senior Investigator',
    name: 'Michael Ross',
    email: 'investigator@interpol.int',
    employeeId: 'SEN-001',
    badge: 'Tier-3 Lead',
    badgeColor: 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
  },
  {
    roleKey: 'ADMIN',
    roleLabel: 'System Administrator',
    name: 'Sarah Connor',
    email: 'admin@sentineltrace.ai',
    employeeId: 'ADM-001',
    badge: 'Tier-1 Security',
    badgeColor: 'border-cyan-500/40 bg-cyan-950/60 text-cyan-300'
  },
  {
    roleKey: 'JUNIOR_INVESTIGATOR',
    roleLabel: 'Junior Field Agent',
    name: 'John Miller',
    email: 'junior@sentineltrace.ai',
    employeeId: 'JUN-001',
    badge: 'Tier-2 Field',
    badgeColor: 'border-blue-500/40 bg-blue-950/60 text-blue-300'
  },
  {
    roleKey: 'ANALYST',
    roleLabel: 'AI Threat Analyst',
    name: 'Emily Watson',
    email: 'analyst@sentineltrace.ai',
    employeeId: 'ANA-001',
    badge: 'Threat Intel',
    badgeColor: 'border-purple-500/40 bg-purple-950/60 text-purple-300'
  }
];

export default function LoginView({ onLoginSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('investigator@interpol.int');
  const [password, setPassword] = useState('Password@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [selectedDemoIndex, setSelectedDemoIndex] = useState(0);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await login(email, password);
      setLoading(false);
      const userObj = res?.user || res?.data?.user;
      const targetRoute = getDefaultRouteForRole(userObj?.role);
      if (onLoginSuccess) {
        onLoginSuccess(targetRoute, userObj);
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleSelectDemoAccount = (demoAcc, index) => {
    setSelectedDemoIndex(index);
    setEmail(demoAcc.email);
    setPassword('Password@123');
    setErrorMessage('');
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setErrorMessage('Please enter your official email address first.');
      return;
    }
    setErrorMessage('');
    try {
      await authService.forgotPassword(email);
      setForgotSent(true);
      setTimeout(() => setForgotSent(false), 5000);
    } catch (err) {
      setErrorMessage(err.message || 'Password reset request failed.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0F17] text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans selection:bg-emerald-500 selection:text-black">
      {/* Background Animated Cyber Mesh Grids */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Main Glassmorphic Container */}
      <div className="w-full max-w-5xl rounded-3xl bg-slate-900/85 border border-slate-800 backdrop-blur-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* Left Side: Branding & Cyber Information Panel */}
        <div className="lg:col-span-5 p-8 sm:p-10 bg-gradient-to-br from-[#121927] via-[#0E1420] to-emerald-950/40 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-teal-600/10 blur-3xl pointer-events-none" />

          {/* Top Logo & Title */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 shadow-xl shadow-emerald-500/20">
                <Shield className="w-6 h-6 text-white absolute" />
                <Blocks className="w-4 h-4 text-emerald-200 translate-x-1 translate-y-1 opacity-90" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white font-['Space_Grotesk'] leading-tight">
                  SENTINEL<span className="text-emerald-400">TRACE</span>
                </h1>
                <span className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase font-semibold">
                  Enterprise AI Forensics
                </span>
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white font-['Space_Grotesk'] leading-tight mb-3">
              Cryptocurrency Crime Investigation Platform
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 font-medium">
              AI-Powered Blockchain Intelligence, Multi-Chain Transaction Graphing, Neural Laundering Detection & Court-Admissible Forensic Analysis.
            </p>
          </div>

          {/* Middle Feature Highlights */}
          <div className="my-6 space-y-3">
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-3 text-xs">
              <div className="p-2 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-800/80 shrink-0">
                <Cpu className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="font-bold text-white block font-['Space_Grotesk']">GraphSAGE GNN & SHAP XAI</span>
                <span className="text-[11px] text-slate-300 font-medium">Automated peel chain & mixer flow tracing</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-3 text-xs">
              <div className="p-2 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-800/80 shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="font-bold text-white block font-['Space_Grotesk']">FIPS 180-4 Cryptographic Audit</span>
                <span className="text-[11px] text-slate-300 font-medium">SHA-256 evidence vault & legal export center</span>
              </div>
            </div>
          </div>

          {/* Bottom Compliance Badge */}
          <div className="flex items-center justify-between text-[11px] font-mono pt-4 border-t border-slate-800 font-medium text-slate-300">
            <span>INTERPOL / EU-FIU Clearance</span>
            <span className="text-emerald-400 flex items-center gap-1 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Node 2026-v2.4
            </span>
          </div>
        </div>

        {/* Right Side: Login Card Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-slate-900/95">
          <div>
            <div className="mb-4">
              <h3 className="text-xl font-bold font-['Space_Grotesk'] mb-1 text-white">
                Authorized Agency Access
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                Enter your agency email or Employee ID and password to access restricted forensic modules.
              </p>
            </div>

            {/* Quick Demo Role Auto-Selector */}
            <div className="mb-4 p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5 font-['Space_Grotesk']">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Quick-Select Agency Demo Role:
                </span>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <Key className="w-3 h-3" /> Password: <code className="bg-emerald-950 px-1 py-0.5 rounded text-emerald-300 font-bold">Password@123</code>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc, idx) => {
                  const isSelected = email.toLowerCase() === acc.email.toLowerCase() || email.toLowerCase() === acc.employeeId.toLowerCase();
                  return (
                    <button
                      key={acc.roleKey}
                      type="button"
                      onClick={() => handleSelectDemoAccount(acc, idx)}
                      className={`text-left p-2 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                        isSelected 
                          ? 'border-emerald-500 bg-emerald-950/40 shadow-sm shadow-emerald-500/20' 
                          : 'border-slate-800 hover:border-slate-700 bg-slate-900/80 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[11px] font-bold text-white font-['Space_Grotesk'] truncate">
                          {acc.name}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded border font-mono ${acc.badgeColor}`}>
                          {acc.employeeId}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-300 truncate">
                        {acc.roleLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/90 border border-red-800 text-red-200 text-xs flex items-center gap-2 font-mono animate-in fade-in duration-200 font-medium">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span className="flex-1">{errorMessage}</span>
              </div>
            )}

            {/* Forgot Password Success Alert */}
            {forgotSent && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/90 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2 font-mono animate-in fade-in duration-200 font-medium">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Password reset link dispatched to {email}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {/* Email / Employee ID Field */}
              <div>
                <label className="block font-semibold mb-1 text-slate-200">
                  Official Email Address or Employee ID:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="investigator@interpol.int or SEN-001"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono transition text-xs"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block font-semibold mb-1 text-slate-200">
                  Security Password:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono transition text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer hover:text-white font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
                  />
                  <span>Remember Agency Terminal</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-emerald-400 hover:text-emerald-300 hover:underline text-xs font-semibold cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-950/60 flex items-center justify-center gap-2 font-['Space_Grotesk'] tracking-wide cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2 font-mono text-white">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Authenticating Agency Session...
                  </span>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 text-white" />
                    <span>Authenticate Session</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-[11px] font-mono font-medium text-slate-400">
            © 2026 SentinelTrace AI. All Rights Reserved. Restricted Access Platform.
          </div>
        </div>
      </div>
    </div>
  );
}
