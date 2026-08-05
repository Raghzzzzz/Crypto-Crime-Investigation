import React, { useState, useEffect } from 'react';
import { 
  Search, 
  X, 
  Clock, 
  ArrowRight, 
  Filter, 
  FileText, 
  Briefcase, 
  ShieldAlert, 
  ArrowRightLeft, 
  FolderLock, 
  UserCheck 
} from 'lucide-react';

export default function GlobalSearchModal({ isOpen, onClose, onNavigate }) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [recentSearches, setRecentSearches] = useState([
    '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    'CASE-2026-8821',
    'Tornado Cash Pool 0x12D6',
    'Agent Sarah Connor'
  ]);

  const searchDatabase = [
    { category: 'Wallet Address', title: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', desc: 'Lazarus Group Hop | Score 98/100', view: 'wallet' },
    { category: 'Wallet Address', title: '1Lbc9g52v78m2E543n8u190Vn7B1z3q1', desc: 'Hydra Darknet Market Vendor | Score 94/100', view: 'wallet' },
    { category: 'Transaction Hash', title: '0x9a8f4c21e78b9012a3456789abcdef31c2', desc: 'Tornado Cash Pool Inflow (145 ETH)', view: 'transaction' },
    { category: 'Case ID', title: 'CASE-2026-8821', desc: 'Active Money Laundering Seizure Case', view: 'cases' },
    { category: 'Investigator Name', title: 'Agent Sarah Connor (FIU-04)', desc: 'Lead Cybercrime Investigator', view: 'profile' },
    { category: 'Evidence ID', title: 'EV-8821-A (Tornado_Relay_Trace.pcap)', desc: 'Verified SHA-256 Packet Capture', view: 'evidence' },
    { category: 'Audit Log', title: 'LOG-9921 (SHA-256 Verification)', desc: 'Court Exhibit #EX-992-B Verified', view: 'audit' },
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Trigger open via custom event or direct call
          window.dispatchEvent(new CustomEvent('toggle-search-modal'));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredResults = searchDatabase.filter((item) => {
    const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesQuery = item.title.toLowerCase().includes(query.toLowerCase()) || 
                          item.desc.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleSelectResult = (item) => {
    if (!recentSearches.includes(item.title)) {
      setRecentSearches([item.title, ...recentSearches.slice(0, 4)]);
    }
    onNavigate(item.view);
    onClose();
    setQuery('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/90">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Wallet (0x...), TX Hash, Case ID, Investigator, Evidence ID... (Esc to close)"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            autoFocus
          />
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              Ctrl + K
            </span>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[10px] text-slate-400 font-mono uppercase mr-1">Filter:</span>
          {['ALL', 'Wallet Address', 'Transaction Hash', 'Case ID', 'Investigator Name', 'Evidence ID', 'Audit Log'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-0.5 rounded-lg text-[11px] transition ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Content Body */}
        <div className="p-4 max-h-[380px] overflow-y-auto divide-y divide-slate-800/60">
          {query ? (
            filteredResults.length > 0 ? (
              filteredResults.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectResult(item)}
                  className="w-full text-left py-3 px-2 hover:bg-slate-800/50 rounded-xl transition flex items-center justify-between group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-blue-950 text-blue-300 border border-blue-800">
                        {item.category}
                      </span>
                      <span className="text-xs font-mono font-semibold text-slate-200 group-hover:text-cyan-400 transition">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 pl-1">{item.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 transition" />
                </button>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No matching intelligence records found for "{query}".
              </div>
            )
          ) : (
            /* Recent Searches View */
            <div className="space-y-3 pt-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Recent Searches:</span>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((rec, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuery(rec)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-cyan-300 hover:border-slate-700 transition"
                  >
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono">{rec}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
