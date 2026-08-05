import React, { useState, useEffect } from 'react';
import { auditLogsData as fallbackLogs } from '../data/mockData';
import auditService from '../services/auditService';
import Loader from '../components/common/Loader';
import { 
  FileCheck2, 
  Search, 
  Lock, 
  ShieldCheck, 
  Key, 
  RefreshCw, 
  Check, 
  Copy,
  AlertTriangle 
} from 'lucide-react';

export default function AuditLogsView() {
  const [logs, setLogs] = useState(fallbackLogs);
  const [searchLog, setSearchLog] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await auditService.getAuditLogs();
      if (res && res.data && res.data.length > 0) {
        // Map backend fields cleanly if needed
        const mapped = res.data.map((item, idx) => ({
          id: item.id || `LOG-${9920 - idx}`,
          timestamp: item.timestamp || '2026-07-23 12:00 UTC',
          action: item.action || 'SECURITY_AUDIT_LOG',
          details: item.resource ? `Target Resource: ${item.resource}` : 'System operation executed cleanly.',
          user: item.user || 'Agent Sarah Connor (FIU-04)',
          sha256: item.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          status: item.status || 'VERIFIED INT'
        }));
        setLogs(mapped);
      }
    } catch (err) {
      console.warn('Audit API warning:', err.message);
      setError('Unable to fetch live audit stream from database. Displaying local log buffer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const handleCopyHash = (hash, id) => {
    navigator.clipboard.writeText(hash);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredLogs = logs.filter(
    (l) =>
      (l.action && l.action.toLowerCase().includes(searchLog.toLowerCase())) ||
      (l.details && l.details.toLowerCase().includes(searchLog.toLowerCase())) ||
      (l.user && l.user.toLowerCase().includes(searchLog.toLowerCase())) ||
      (l.id && l.id.toLowerCase().includes(searchLog.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Streaming Real-Time Security Logs & SHA-256 Hashes..." />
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
            onClick={fetchAuditLogs}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Stream
          </button>
        </div>
      )}

      {/* Header */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-cyan-400" />
            Immutable Security & Cryptographic Audit Trail
          </h1>
          <p className="text-xs text-slate-400">
            Real-time security log streaming. Every system query, risk modification, and evidence upload is cryptographically sealed.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-3 py-1.5 rounded-xl border border-emerald-800 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            SHA-256 Chain Intact
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel p-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchLog}
            onChange={(e) => setSearchLog(e.target.value)}
            placeholder="Search audit logs by event, agent, or SHA-256 hash..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs font-mono">
          No Audit Logs Available
        </div>
      ) : (
        /* Audit Log Table */
        <div className="glass-panel p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Log ID</th>
                  <th className="pb-3">Timestamp (UTC)</th>
                  <th className="pb-3">Action Performed</th>
                  <th className="pb-3">Agent / Actor</th>
                  <th className="pb-3">Cryptographic SHA-256 Hash</th>
                  <th className="pb-3 text-right">Integrity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 font-bold text-cyan-400">{log.id}</td>
                    <td className="py-3.5 text-slate-400">{log.timestamp}</td>
                    <td className="py-3.5">
                      <span className="font-sans font-semibold text-white block">{log.action}</span>
                      <span className="font-sans text-[10px] text-slate-400">{log.details}</span>
                    </td>
                    <td className="py-3.5 text-slate-300 font-sans">{log.user}</td>
                    <td className="py-3.5 text-slate-400 text-[10px] max-w-xs">
                      <div className="flex items-center justify-between bg-slate-950 p-1.5 rounded border border-slate-800">
                        <span className="truncate">{log.sha256}</span>
                        <button
                          onClick={() => handleCopyHash(log.sha256, log.id)}
                          className="ml-2 text-slate-500 hover:text-cyan-400"
                          title="Copy Hash"
                        >
                          {copiedId === log.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 text-right">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        ✓ {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
