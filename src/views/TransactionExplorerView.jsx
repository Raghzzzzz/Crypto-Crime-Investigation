import React, { useState, useEffect } from 'react';
import { isValidTxHash, getTransaction } from '../services/blockchainService';
import Loader from '../components/common/Loader';
import { 
  ArrowRightLeft, 
  Search, 
  GitCommit, 
  Copy, 
  Check, 
  AlertTriangle, 
  RefreshCw 
} from 'lucide-react';

const DEFAULT_SAMPLE_TX = '0x9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2';

export default function TransactionExplorerView() {
  const [txHash, setTxHash] = useState(DEFAULT_SAMPLE_TX);
  const [copied, setCopied] = useState(false);
  const [txData, setTxData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLiveTransaction = async (hashToQuery) => {
    const cleanHash = hashToQuery?.trim() || DEFAULT_SAMPLE_TX;

    if (!isValidTxHash(cleanHash)) {
      setError('Invalid Ethereum transaction hash format. Must be 0x followed by 64 hex characters.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await getTransaction(cleanHash);
      setTxData(data);
    } catch (err) {
      console.warn('Live transaction query error:', err.message);
      setError(err.message || 'Failed to fetch transaction payload from Ethereum nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveTransaction(DEFAULT_SAMPLE_TX);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (txHash.trim()) {
      fetchLiveTransaction(txHash.trim());
    }
  };

  const handleCopy = () => {
    if (txData?.hash) {
      navigator.clipboard.writeText(txData.hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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
            onClick={() => fetchLiveTransaction(txHash)}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Payload Decode
          </button>
        </div>
      )}

      {/* Header Search */}
      <div className="glass-panel p-6">
        <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-2 flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
          Live Transaction Hash Explorer & Hop Trace
        </h1>
        <p className="text-xs text-slate-400 mb-4">
          Inspect raw transaction payloads, zero-knowledge mixer interactions, gas tip anomalies, and relay execution paths.
        </p>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            placeholder="Paste Ethereum 0x Transaction Hash..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-blue-900/30 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {loading ? 'Decoding...' : 'Decode TX Payload'}
          </button>
        </form>
      </div>

      {loading && !txData && (
        <div className="min-h-[300px] flex items-center justify-center p-12 glass-panel">
          <Loader text="Querying Ethereum Mainnet Block Payload & Decoding Contract Execution..." />
        </div>
      )}


      {txData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Transaction Details */}
          <div className="lg:col-span-8 glass-panel p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 mb-2 inline-block">
                  Ethereum Mainnet
                </span>
                <h2 className="text-xs font-mono font-bold text-white flex items-center gap-2 break-all">
                  {txData.hash}
                  <button onClick={handleCopy} className="text-slate-400 hover:text-cyan-400 transition" title="Copy TX Hash">
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </h2>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-950/60 border border-emerald-900/80 shrink-0">
                <div className="text-center">
                  <div className="text-xl font-bold font-['Space_Grotesk'] text-emerald-400">{txData.status}</div>
                  <div className="text-[9px] uppercase font-mono text-emerald-300 font-semibold">{txData.confirmations} Confirmations</div>
                </div>
              </div>
            </div>

            {/* Transfers Info */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">From Address (Sender)</span>
                  <div className="text-xs font-mono font-bold text-purple-400 mt-1">{txData.from}</div>
                </div>
                <ArrowRightLeft className="w-5 h-5 text-cyan-400 self-center hidden sm:block" />
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">To Address (Recipient)</span>
                  <div className="text-xs font-mono font-bold text-red-400 mt-1">{txData.to}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Transfer Value</span>
                  <div className="text-sm font-bold text-emerald-400 mt-1">{txData.value}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">USD Est. Value</span>
                  <div className="text-sm font-semibold text-slate-200 mt-1">{txData.valueUSD}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Gas Price</span>
                  <div className="text-xs font-mono text-slate-300 mt-1">{txData.gasPrice}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Block Height</span>
                  <div className="text-xs font-bold text-cyan-400 mt-1">#{txData.blockNumber}</div>
                </div>
              </div>
            </div>

            {/* Input Data Box */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Contract Call Input Data:</span>
              <div className="text-xs font-mono text-cyan-400 break-all bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                {txData.inputData}
              </div>
            </div>
          </div>

          {/* Right Column: Execution Hop Steps */}
          <div className="lg:col-span-4 glass-panel p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-cyan-400" />
              On-Chain Execution Tracing
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Transaction Nonce:</span>
                <span className="font-bold text-white">{txData.nonce}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Gas Limit / Gas Used:</span>
                <span className="font-bold text-cyan-400">{txData.gasUsed}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Timestamp:</span>
                <span className="text-slate-300">{txData.timestamp}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
