import React, { useState, useEffect } from 'react';
import { 
  isValidAddress, 
  getWalletInfo, 
  getTransactionHistory, 
  getTokenTransfers, 
  getInternalTransactions, 
  calculateWalletRisk, 
  generateAISummary, 
  exportReport 
} from '../services/blockchainService';
import Loader from '../components/common/Loader';
import { 
  Search, 
  ArrowRightLeft, 
  Copy, 
  Check, 
  Bot, 
  Layers, 
  AlertTriangle,
  RefreshCw,
  FileText,
  FileCode
} from 'lucide-react';

const DEFAULT_SAMPLE_ADDR = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';

export default function WalletInvestigationView() {
  const [searchAddr, setSearchAddr] = useState(DEFAULT_SAMPLE_ADDR);
  const [copied, setCopied] = useState(false);
  const [walletInfo, setWalletInfo] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [tokenTransfers, setTokenTransfers] = useState([]);
  const [_internalTxs, setInternalTxs] = useState([]);
  const [riskData, setRiskData] = useState(null);
  const [aiSummaryText, setAiSummaryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  const fetchLiveWalletData = async (addressToQuery) => {
    const cleanAddr = addressToQuery?.trim() || DEFAULT_SAMPLE_ADDR;
    
    if (!isValidAddress(cleanAddr)) {
      setError('Invalid Ethereum address format. Please enter a valid 0x wallet address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [info, txs, tokens, internals] = await Promise.all([
        getWalletInfo(cleanAddr),
        getTransactionHistory(cleanAddr),
        getTokenTransfers(cleanAddr),
        getInternalTransactions(cleanAddr)
      ]);

      const risk = calculateWalletRisk(cleanAddr, txs);
      const summary = generateAISummary(info, txs, risk.score);

      setWalletInfo(info);
      setTransactions(txs);
      setTokenTransfers(tokens);
      setInternalTxs(internals);
      setRiskData(risk);
      setAiSummaryText(summary);
    } catch (err) {
      console.warn('Live Ethereum query error:', err.message);
      setError(err.message || 'Failed to fetch live Ethereum blockchain data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveWalletData(DEFAULT_SAMPLE_ADDR);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchAddr.trim()) {
      fetchLiveWalletData(searchAddr.trim());
    }
  };

  const handleCopy = () => {
    if (walletInfo?.address) {
      navigator.clipboard.writeText(walletInfo.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExport = async (format) => {
    if (!walletInfo) return;
    setExporting(true);
    try {
      await exportReport(walletInfo, transactions, riskData, format);
    } catch (e) {
      console.error('Export error:', e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchLiveWalletData(searchAddr)}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Query
          </button>
        </div>
      )}

      {/* Search Header */}
      <div className="glass-panel p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
              <Search className="w-5 h-5 text-cyan-400" />
              Live Ethereum Wallet Forensics
            </h1>
            <p className="text-xs text-slate-400">
              Real-time on-chain telemetry, ERC20 transfer traces, automated AI threat summary, and SHA-256 forensic reports.
            </p>
          </div>

          {/* Export Report Buttons */}
          {walletInfo && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleExport('json')}
                disabled={exporting}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 text-slate-200 text-xs font-mono font-semibold transition flex items-center gap-1.5"
              >
                <FileCode className="w-3.5 h-3.5 text-cyan-400" /> JSON
              </button>
              <button
                onClick={() => handleExport('csv')}
                disabled={exporting}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500 text-slate-200 text-xs font-mono font-semibold transition flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-400" /> CSV
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={searchAddr}
            onChange={(e) => setSearchAddr(e.target.value)}
            placeholder="Enter Ethereum 0x Wallet Address..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-blue-900/30 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {loading ? 'Investigating...' : 'Investigate Wallet'}
          </button>
        </form>
      </div>

      {loading && !walletInfo && (
        <div className="min-h-[300px] flex items-center justify-center p-12 glass-panel">
          <Loader text="Querying Live Ethereum RPC Nodes & Calculating Risk Embeddings..." />
        </div>
      )}


      {walletInfo && (
        <>
          {/* Main Dossier Summary Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Core Identity Card */}
            <div className="lg:col-span-8 glass-panel p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                      Ethereum Mainnet
                    </span>
                    {riskData?.category === 'CRITICAL' && (
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                        High Risk Flagged
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-mono font-bold text-white flex items-center gap-2">
                    {walletInfo.address}
                    <button onClick={handleCopy} className="text-slate-400 hover:text-cyan-400 transition" title="Copy Address">
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </h2>
                </div>

                {/* Risk Gauge Meter Box */}
                <div className={`flex items-center gap-3 p-3 rounded-xl border ${
                  riskData?.category === 'CRITICAL' ? 'bg-red-950/60 border-red-900/80' : 'bg-emerald-950/60 border-emerald-900/80'
                }`}>
                  <div className="text-center">
                    <div className={`text-2xl font-bold font-['Space_Grotesk'] ${
                      riskData?.category === 'CRITICAL' ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                      {riskData?.score}/100
                    </div>
                    <div className="text-[9px] uppercase font-mono font-semibold">
                      {riskData?.category} THREAT
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Parameters Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">ETH Balance</span>
                  <div className="text-xs font-bold text-slate-200 mt-1">{walletInfo.ethBalance}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">USD Est. Value</span>
                  <div className="text-xs font-bold text-emerald-400 mt-1">{walletInfo.usdValue}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Wallet Type</span>
                  <div className="text-xs font-semibold text-purple-400 mt-1">{walletInfo.walletType}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">On-Chain Tx Count</span>
                  <div className="text-xs font-bold text-cyan-400 mt-1">{walletInfo.transactionCount} TXs</div>
                </div>
              </div>

              {/* AI Summary Box */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-semibold text-white font-['Space_Grotesk']">
                    AI Forensic Automated Assessment
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {aiSummaryText}
                </p>
              </div>
            </div>

            {/* Right Column: ERC20 Token Holdings */}
            <div className="lg:col-span-4 glass-panel p-6 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  ERC20 Token Transfers
                </h3>
                <div className="space-y-3">
                  {tokenTransfers.map((t, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="font-mono font-bold text-white text-xs block">{t.tokenSymbol} ({t.tokenName})</span>
                        <span className="text-[10px] text-slate-400">From {t.from}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-400">{t.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>First Activity:</span>
                  <span className="text-slate-300">{walletInfo.firstSeen}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Activity:</span>
                  <span className="text-slate-300">{walletInfo.lastActivity}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction History Table */}
          <div className="glass-panel p-6">
            <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-4 flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
              Live Ethereum Transaction Stream ({transactions.length} Records)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="pb-3">TX Hash</th>
                    <th className="pb-3">Direction</th>
                    <th className="pb-3">From</th>
                    <th className="pb-3">To</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Gas Price</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {transactions.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 text-cyan-400 font-medium truncate max-w-[150px]">{tx.hash}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          tx.type === 'INCOMING' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-blue-950 text-blue-300 border border-blue-800'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3 text-slate-300 truncate max-w-[120px]">{tx.from}</td>
                      <td className="py-3 text-slate-300 truncate max-w-[120px]">{tx.to}</td>
                      <td className="py-3 font-semibold text-white">{tx.value}</td>
                      <td className="py-3 text-slate-400">{tx.gasPrice}</td>
                      <td className="py-3 text-right">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
