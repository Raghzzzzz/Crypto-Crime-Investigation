import React from 'react';
import { 
  X, 
  FileCode, 
  Key, 
  ShieldCheck, 
  Download, 
  ExternalLink,
  FileText,
  Lock,
  CheckCircle2
} from 'lucide-react';

export default function EvidencePreviewModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-950 border border-blue-800 flex items-center justify-center text-cyan-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
                Court Exhibit File Preview
                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                  ✓ VERIFIED SHA-256
                </span>
              </h3>
              <p className="text-[10px] font-mono text-slate-400">Exhibit ID: {item.id} • Custodian: {item.custodian}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Viewer Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* File Metadata Card */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">File Name:</span>
              <span className="text-white font-bold">{item.fileName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">File Size:</span>
              <span className="text-cyan-400">{item.fileSize}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Timestamp Sealed:</span>
              <span className="text-slate-300">{item.timestamp}</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">SHA-256 Hash Digest:</span>
              <span className="text-[10px] text-emerald-400 font-bold break-all ml-2">{item.sha256}</span>
            </div>
          </div>

          {/* Simulated File Payload Viewer */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <span className="text-[10px] text-slate-400 uppercase font-mono block mb-2">Cryptographic Hex Payload Snippet:</span>
            <pre className="text-[11px] font-mono text-emerald-400 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-relaxed border border-slate-800">
{`00000000  0a 1f 8b 08 00 00 00 00  02 03 4b c7 4f cb 4c 4b  |..........K.O.LK|
00000010  2c 56 48 49 2c 2e 51 32  d4 33 30 34 32 04 31 33  |,VHI,.Q2.3042.13|
00000020  37 31 35 32 30 30 04 64  63 60 60 00 02 e2 ad 88  |715200.dc\`\`.....|
00000030  71 c7 65 6e c7 ab 88 b0  98 de fb 75 1b 74 01 b5  |q.en.......u.t..|
00000040  [VERIFIED PACKET WITNESS TRACE - MATCHED INTERPOL HASH]`}</pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-between items-center">
          <span className="text-[10px] text-slate-400 font-mono">Status: Court Admissible Evidence</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
