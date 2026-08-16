import React, { useState, useEffect } from 'react';
import { 
  Search, 
  X, 
  Briefcase, 
  ArrowRightLeft, 
  Search as WalletIcon, 
  UserCheck, 
  FolderLock, 
  Clock, 
  ChevronRight,
  ShieldAlert,
  History
} from 'lucide-react';
import caseService from '../../services/caseService';

export default function GlobalSearchModal({ isOpen, onClose, onNavigate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [cases, setCases] = useState([]);
  const [recentSearches, setRecentSearches] = useState([
    '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    'CASE-2026-8841',
    'Tornado Cash Relay',
    'Senior Investigator M. Ross'
  ]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('toggle-search-modal'));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const loadCases = async () => {
        try {
          const res = await caseService.getCases();
          const items = res?.data || res?.cases || [];
          setCases(items);
        } catch (e) {}
      };
      loadCases();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectResult = (viewName, searchString) => {
    if (searchString && !recentSearches.includes(searchString)) {
      setRecentSearches([searchString, ...recentSearches.slice(0, 3)]);
    }
    if (onNavigate) {
      onNavigate(viewName);
    }
    onClose();
  };

  const mockWallets = [
    { type: 'WALLET', id: '0x71C7...976F', full: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', label: 'Tornado Cash Inflow Target', risk: '98/100', view: 'wallet' },
    { type: 'WALLET', id: '1Lbc9g...W7bV', full: '1Lbc9g9BPr4M257Z254W7bV', label: 'Hydra Darknet BTC Cold Storage', risk: '94/100', view: 'wallet' },
    { type: 'WALLET', id: '0x3f5C...f0bE', full: '0x3f5CE5FBFE3E9af3971dD833D26bA9b5C936f0bE', label: 'Binance CEX Deposit Endpoint', risk: '87/100', view: 'wallet' }
  ];

  const searchCategories = ['ALL', 'WALLETS', 'TRANSACTIONS', 'CASES', 'EVIDENCE', 'AUDIT LOGS'];

  const filteredCases = cases.filter(c => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return (c.caseNumber || c.id || '').toLowerCase().includes(s) ||
           (c.title || '').toLowerCase().includes(s) ||
           (c.targetAddress || '').toLowerCase().includes(s);
  });

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-start justify-center pt-20 p-4">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Search Header Input */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/90">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Global Search: Enter Wallet (0x...), TX Hash, Case ID, Investigator, or Evidence SHA-256..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="p-1 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 text-slate-400 hover:text-white">
            ESC
          </button>
        </div>

        {/* Category Filters Pill Row */}
        <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto">
          {searchCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-lg text-[10px] font-mono font-semibold transition ${
                activeCategory === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Recent Searches */}
        {!searchTerm && (
          <div className="p-4 space-y-3">
            <span className="text-[10px] text-slate-400 font-mono uppercase flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-cyan-400" />
              Recent Investigative Queries
            </span>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setSearchTerm(item)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:border-cyan-500 hover:text-white transition font-mono"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {/* Wallets */}
          {(activeCategory === 'ALL' || activeCategory === 'WALLETS') && (
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">Wallet Entities ({mockWallets.length})</span>
              {mockWallets.map((w, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectResult(w.view, w.full)}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500 transition cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
                      <WalletIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-mono font-bold text-white block group-hover:text-cyan-400 transition">{w.full}</span>
                      <span className="text-[10px] text-slate-400">{w.label}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
                      Risk {w.risk}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Cases */}
          {(activeCategory === 'ALL' || activeCategory === 'CASES') && filteredCases.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">Investigation Cases ({filteredCases.length})</span>
              {filteredCases.map((c) => (
                <div
                  key={c.id || c.caseNumber}
                  onClick={() => handleSelectResult('cases', c.caseNumber || c.id)}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500 transition cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-950 text-blue-400 border border-blue-800">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-mono font-bold text-white block group-hover:text-cyan-400 transition">{c.caseNumber || c.id} - {c.title || 'Case'}</span>
                      <span className="text-[10px] text-slate-400">Target: {c.targetAddress || '0x71C...'} • {c.assignedAgent || 'Lead Investigator'}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
