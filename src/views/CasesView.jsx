import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { recentCases as fallbackCases } from '../data/mockData';
import caseService from '../services/caseService';
import Loader from '../components/common/Loader';
import PermissionGate from '../components/common/PermissionGate';
import { 
  Briefcase, 
  Plus, 
  Search, 
  Filter, 
  ShieldAlert, 
  UserCheck, 
  Clock, 
  DollarSign,
  ChevronRight,
  X,
  CheckCircle2,
  FileText,
  FolderLock,
  AlertTriangle,
  RefreshCw,
  Trash2
} from 'lucide-react';

export default function CasesView() {
  const [casesList, setCasesList] = useState(fallbackCases);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchCase, setSearchCase] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCaseDetail, setSelectedCaseDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // New Case Form State
  const [newWallet, setNewWallet] = useState('');
  const [newCrimeType, setNewCrimeType] = useState('Money Laundering');
  const [newRisk, setNewRisk] = useState('CRITICAL');
  const [newAmount, setNewAmount] = useState('$5.4M');
  const [newNotes, setNewNotes] = useState('');

  const fetchCasesData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await caseService.getCases();
      if (res && res.data) {
        setCasesList(res.data);
      }
    } catch (err) {
      console.warn('Cases API warning:', err.message);
      setError('Unable to fetch live cases from backend database. Displaying local docket cache.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCasesData();
  }, []);

  const filteredCases = casesList.filter((c) => {
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus;
    const matchesSearch = c.id.toLowerCase().includes(searchCase.toLowerCase()) || 
                          c.wallet.toLowerCase().includes(searchCase.toLowerCase()) ||
                          c.crimeType.toLowerCase().includes(searchCase.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleCreateCase = async (e) => {
    e.preventDefault();
    if (!newWallet.trim()) return;

    const newCasePayload = {
      wallet: newWallet.trim(),
      crimeType: newCrimeType,
      risk: newRisk,
      amount: newAmount || '$5.4M',
      investigator: 'Agent Sarah Connor (FIU-04)'
    };

    try {
      const res = await caseService.createCase(newCasePayload);
      if (res && res.data) {
        setCasesList([res.data, ...casesList]);
      } else {
        const fallbackId = `CASE-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        setCasesList([{ id: fallbackId, ...newCasePayload, status: 'ACTIVE', lastUpdated: 'Just now' }, ...casesList]);
      }
    } catch (err) {
      console.warn('Case creation API fallback:', err.message);
      const fallbackId = `CASE-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setCasesList([{ id: fallbackId, ...newCasePayload, status: 'ACTIVE', lastUpdated: 'Just now' }, ...casesList]);
    }

    setIsModalOpen(false);

    // Trigger celebration confetti
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 }
    });

    // Reset Form
    setNewWallet('');
    setNewAmount('$5.4M');
    setNewNotes('');
  };

  const handleDeleteCase = async (caseId) => {
    try {
      await caseService.deleteCase(caseId);
    } catch (err) {
      console.warn('Delete case API warning:', err.message);
    }
    setCasesList(casesList.filter(c => c.id !== caseId));
    if (selectedCaseDetail?.id === caseId) {
      setSelectedCaseDetail(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Fetching Active Case Dockets & Seizure Files..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert with Retry */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchCasesData}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Header Toolbar */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-cyan-400" />
            Cybercrime Case Management Directory
          </h1>
          <p className="text-xs text-slate-400">
            Active FIU & Law Enforcement seizure cases, investigator assignments, and target asset tracking.
          </p>
        </div>

        <PermissionGate permission="cases:create">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition flex items-center gap-2 shadow-lg shadow-blue-900/30 hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            File New Investigation Case
          </button>
        </PermissionGate>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchCase}
            onChange={(e) => setSearchCase(e.target.value)}
            placeholder="Search Case ID, wallet address, or investigator..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'ACTIVE', 'IN REVIEW', 'SEIZED', 'PENDING ACTION'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                filterStatus === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filteredCases.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs font-mono">
          No Investigation Cases Found
        </div>
      ) : (
        /* Cases Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCases.map((c) => (
            <div key={c.id} className="glass-panel p-5 space-y-4 hover:border-cyan-500/40 transition">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-cyan-400">{c.id}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  c.risk === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}>
                  {c.risk}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Crime Category:</span>
                  <div className="font-semibold text-white mt-0.5">{c.crimeType}</div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Target Wallet:</span>
                  <div className="font-mono text-slate-300 mt-0.5 truncate">{c.wallet}</div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-[10px] text-slate-400">Total Laundered Amount:</span>
                  <span className="font-mono font-bold text-emerald-400">{c.amount}</span>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-slate-800/60">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-cyan-400" />
                    {c.investigator}
                  </span>
                  <span className="text-[9px] text-slate-500">{c.lastUpdated}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={() => setSelectedCaseDetail(c)}
                  className="flex-1 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 text-xs font-semibold text-slate-200 hover:text-cyan-400 transition flex items-center justify-center gap-1"
                >
                  Open Case Vault <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <PermissionGate permission="cases:close">
                  <button
                    onClick={() => handleDeleteCase(c.id)}
                    className="p-2 rounded-xl bg-red-950/60 border border-red-900/60 text-red-400 hover:bg-red-900 transition"
                    title="Archive Case Docket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </PermissionGate>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* File New Case Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-['Space_Grotesk']">
                  File New Cybercrime Investigation Case
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="p-6 space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-medium block mb-1">Target Wallet Address (Required):</label>
                <input
                  type="text"
                  required
                  value={newWallet}
                  onChange={(e) => setNewWallet(e.target.value)}
                  placeholder="Enter 0x address, Bitcoin SegWit (bc1q), or Solana address..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Crime Category:</label>
                  <select
                    value={newCrimeType}
                    onChange={(e) => setNewCrimeType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Money Laundering">Money Laundering</option>
                    <option value="Ransomware (LockBit)">Ransomware</option>
                    <option value="Darknet Vendor">Darknet Vendor</option>
                    <option value="Sanction Evasion">Sanction Evasion</option>
                    <option value="DeFi Flash Loan Exploit">DeFi Exploit</option>
                    <option value="Phishing & Scam Ring">Phishing/Scam</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-medium block mb-1">Threat Risk Level:</label>
                  <select
                    value={newRisk}
                    onChange={(e) => setNewRisk(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="CRITICAL">CRITICAL (Score 90+)</option>
                    <option value="HIGH">HIGH (Score 70-89)</option>
                    <option value="MEDIUM">MEDIUM (Score 40-69)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Estimated Laundered Amount ($ USD):</label>
                <input
                  type="text"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  placeholder="e.g. $5.4M"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Initial Case Intelligence Notes:</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Enter initial investigator witness notes or zero-knowledge proof details..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-semibold text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-bold text-xs transition shadow-lg shadow-blue-900/40"
                >
                  Create Case Docket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Case Vault Details Modal */}
      {selectedCaseDetail && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono font-bold text-cyan-400">{selectedCaseDetail.id}</span>
                <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] mt-0.5">{selectedCaseDetail.crimeType}</h3>
              </div>
              <button onClick={() => setSelectedCaseDetail(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Target Wallet:</span>
                <span className="text-white font-bold break-all">{selectedCaseDetail.wallet}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span>Total Laundered: <strong className="text-emerald-400">{selectedCaseDetail.amount}</strong></span>
                <span>Threat: <strong className="text-red-400">{selectedCaseDetail.risk}</strong></span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Assigned Lead Investigator:</span>
                <span className="text-cyan-300 font-sans">{selectedCaseDetail.investigator}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedCaseDetail(null)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition"
            >
              Close Case Vault
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
