import React, { useState } from 'react';
import useAuth from '../hooks/useAuth';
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
  ShieldCheck
} from 'lucide-react';

export default function LoginView({ onLoginSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      await login(email, password);
      setLoading(false);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleForgotPassword = () => {
    if (!email) {
      setErrorMessage('Please enter your official email address first.');
      return;
    }
    setForgotSent(true);
    setTimeout(() => setForgotSent(false), 4000);
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0F17] text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans selection:bg-emerald-500 selection:text-black">
      {/* Background Animated Cyber Mesh Grids */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Main Glassmorphic Container */}
      <div className="w-full max-w-5xl rounded-3xl bg-slate-900/70 border border-slate-800/80 backdrop-blur-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* Left Side: Branding & Cyber Aesthetics */}
        <div className="lg:col-span-6 p-8 sm:p-12 bg-gradient-to-br from-[#121927] via-[#0E1420] to-emerald-950/40 border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between relative overflow-hidden">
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
                <span className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase">
                  Enterprise AI Forensics
                </span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Space_Grotesk'] leading-tight mb-3">
              Cryptocurrency Crime Investigation Platform
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              AI-Powered Blockchain Intelligence, Multi-Chain Transaction Graphing, Neural Laundering Detection & Court-Admissible Forensic Analysis.
            </p>
          </div>

          {/* Middle Feature Highlights */}
          <div className="my-8 space-y-3">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-3 text-xs">
              <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block font-['Space_Grotesk']">GraphSAGE GNN & SHAP XAI</span>
                <span className="text-[11px] text-slate-400">Automated peel chain & mixer flow tracing</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-3 text-xs">
              <div className="p-2 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block font-['Space_Grotesk']">FIPS 180-4 Cryptographic Audit</span>
                <span className="text-[11px] text-slate-400">SHA-256 evidence vault & legal export center</span>
              </div>
            </div>
          </div>

          {/* Bottom Compliance Badge */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-4 border-t border-slate-800/60">
            <span>INTERPOL / EU-FIU Clearance Standard</span>
            <span className="text-emerald-400 flex items-center gap-1 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Node 2026-v2.4
            </span>
          </div>
        </div>

        {/* Right Side: Login Card Form */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between bg-slate-900/90">
          <div>
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1">
                Authorized Agency Login
              </h3>
              <p className="text-xs text-slate-400">
                Enter your official agency email or Employee ID and security password to access restricted investigation modules.
              </p>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs flex items-center gap-2 font-mono animate-in fade-in duration-200">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Forgot Password Success Alert */}
            {forgotSent && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2 font-mono animate-in fade-in duration-200">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Password reset link dispatched to {email}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Email Field */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  Official Email Address:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="investigator@interpol.int"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono transition"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  Password:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-200">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-0"
                  />
                  <span>Remember Device</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-emerald-400 hover:underline text-xs font-medium"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:opacity-95 text-white font-bold text-xs transition shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2 font-['Space_Grotesk'] tracking-wide"
              >
                {loading ? (
                  <span className="flex items-center gap-2 font-mono">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Authenticating Agency Session...
                  </span>
                ) : (
                  <>
                    <span>Authenticate Session</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-[10px] font-mono text-slate-500">
            © 2026 SentinelTrace AI. All Rights Reserved. Restricted Access Platform.
          </div>
        </div>
      </div>
    </div>
  );
}
