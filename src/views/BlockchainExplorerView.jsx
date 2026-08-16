import React, { useState, useEffect } from 'react';
import blockchainService from '../services/blockchainService';
import Loader from '../components/common/Loader';
import { 
  Blocks, 
  Search, 
  ArrowRightLeft, 
  FileCode, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

export default function BlockchainExplorerView() {
  const [activeChain, setActiveChain] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [blocks, setBlocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const chains = ['ALL', 'ETH', 'BTC', 'SOL', 'BNB', 'Polygon'];

  const fetchBlockchainData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [blocksRes, contractsRes] = await Promise.allSettled([
        blockchainService.getLatestBlocks(),
        blockchainService.getSmartContracts()
      ]);

      if (blocksRes.status === 'fulfilled' && blocksRes.value?.data) {
        setBlocks(blocksRes.value.data);
      }
      if (contractsRes.status === 'fulfilled' && contractsRes.value?.data) {
        setContracts(contractsRes.value.data);
      }
      
      // Default live transaction stream
      setTransactions([
        { hash: '0x9a8f...31c2', from: '0x71C7...976F', to: '0x47c0...9999', value: '100.0 ETH', chain: 'ETH', risk: 98 },
        { hash: '0x8b1f...42d1', from: '0x3344...1122', to: '0x71C7...976F', value: '89.2 ETH', chain: 'ETH', risk: 85 },
        { hash: '0x7c2f...53e0', from: '0x1111...097d', to: '0x3f5C...f0bE', value: '45.0 ETH', chain: 'ETH', risk: 24 }
      ]);
    } catch (err) {
      console.warn('Blockchain Explorer API warning:', err.message);
      setError('Unable to fetch live multi-chain blocks. Click Retry to reconnect.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockchainData();
  }, []);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      await blockchainService.searchBlockchain(searchQuery.trim());
    } catch (err) {
      console.warn('Search query warning:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredBlocks = activeChain === 'ALL' ? blocks : blocks.filter(b => b.chain === activeChain);
  const filteredTxs = activeChain === 'ALL' ? transactions : transactions.filter(t => t.chain === activeChain);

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
            onClick={fetchBlockchainData}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Stream
          </button>
        </div>
      )}

      {/* Search Header */}
      <div className="glass-panel p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
              <Blocks className="w-5 h-5 text-cyan-400" />
              Universal Multi-Chain Blockchain Explorer
            </h1>
            <p className="text-xs text-slate-400">
              Cross-chain indexer for blocks, transaction logs, unverified smart contract bytecode, and wallet balances.
            </p>
          </div>

          {/* Chain Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            {chains.map((chain) => (
              <button
                key={chain}
                onClick={() => setActiveChain(chain)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition ${
                  activeChain === chain
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {chain}
              </button>
            ))}
          </div>
        </div>

        {/* Global Explorer Input */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wallet address (0x...), transaction hash, or block height (#21940114)..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-blue-900/30 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {loading ? 'Searching...' : 'Explore Block'}
          </button>
        </form>
      </div>

      {loading && blocks.length === 0 && (
        <div className="min-h-[300px] flex items-center justify-center p-12 glass-panel">
          <Loader text="Streaming Multi-Chain Blocks & Syncing Memory Pool..." />
        </div>
      )}

      {blocks.length === 0 && transactions.length === 0 && !loading ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs font-mono">
          No Blockchain Data Available from Indexer
        </div>
      ) : (
        <>
          {/* Main Grid: Latest Blocks & Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Latest Blocks */}
            <div className="lg:col-span-6 glass-panel p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
                  <Blocks className="w-4 h-4 text-cyan-400" />
                  Latest Mined Blocks ({activeChain})
                </h3>
                <span className="text-[10px] font-mono text-slate-400">Live Block Streaming</span>
              </div>

              <div className="space-y-3">
                {filteredBlocks.map((blk, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs hover:border-slate-700 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-950/80 border border-blue-800 flex items-center justify-center font-mono font-bold text-cyan-400 text-xs">
                        #{blk.number ? blk.number.toString().slice(-4) : '9999'}
                      </div>
                      <div>
                        <div className="font-mono font-bold text-white flex items-center gap-2">
                          Block #{blk.number}
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                            {blk.chain}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">Miner: {blk.miner || blk.validator || 'Mempool Pool'}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-slate-200">{blk.txCount} TXs</div>
                      <span className="text-[9px] text-slate-500">{blk.timestamp ? new Date(blk.timestamp).toLocaleTimeString() : 'Live'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Latest Transactions */}
            <div className="lg:col-span-6 glass-panel p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
                  Latest Block Transactions ({activeChain})
                </h3>
                <span className="text-[10px] font-mono text-slate-400">Memory Pool Filter</span>
              </div>

              <div className="space-y-3">
                {filteredTxs.map((tx, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs hover:border-slate-700 transition">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-cyan-400">{tx.hash}</span>
                        <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                          {tx.chain}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate">
                        {tx.from} -&gt; {tx.to}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-emerald-400">{tx.value}</div>
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-red-950 text-red-400 border border-red-800">
                        Risk {tx.risk}/100
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Smart Contracts Inspector */}
          {contracts.length > 0 && (
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                Recently Deployed Smart Contracts & Bytecode Status
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {contracts.map((sc, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white font-['Space_Grotesk']">{sc.name}</h4>
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded ${sc.verified ? 'bg-emerald-950 text-emerald-300' : 'bg-red-950 text-red-300'}`}>
                        {sc.verified ? '✓ Verified Source' : '⚠ Unverified Bytecode'}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">{sc.address}</div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 border-t border-slate-800/80">
                      <span>{sc.compiler}</span>
                      <span className="font-bold text-emerald-400 font-mono">{sc.chain}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
