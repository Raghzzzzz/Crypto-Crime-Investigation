import React, { useState } from 'react';
import { 
  X, 
  FileCode, 
  Key, 
  ShieldCheck, 
  Download, 
  Eye, 
  Check, 
  Copy, 
  Lock,
  FileText,
  Video,
  Image as ImageIcon
} from 'lucide-react';

export default function EvidencePreviewModal({ item, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!item) return null;

  const handleCopyHash = () => {
    navigator.clipboard.writeText(item.sha256);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isImage = item.fileName.endsWith('.jpg') || item.fileName.endsWith('.png');
  const isVideo = item.fileName.endsWith('.mp4');
  const isPdf = item.fileName.endsWith('.pdf');
  const isJson = item.fileName.endsWith('.json');
  const isPcap = item.fileName.endsWith('.pcap');

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-950/80 border border-blue-800 flex items-center justify-center text-blue-400">
              {isImage ? <ImageIcon className="w-5 h-5" /> : isVideo ? <Video className="w-5 h-5" /> : <FileCode className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
                {item.fileName}
                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono border border-emerald-800">
                  {item.status}
                </span>
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">Exhibit ID: {item.id} • Size: {item.fileSize}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Preview Area */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4 bg-[#070B14]">
          {/* File Render Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono min-h-[180px] flex items-center justify-center text-slate-300">
            {isJson ? (
              <pre className="text-[11px] text-cyan-300 w-full overflow-x-auto whitespace-pre-wrap">
{`{
  "exhibitId": "${item.id}",
  "blockchainTarget": "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  "mixerHopCount": 4,
  "tornadoCashPool": "0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc",
  "zeroKnowledgeProofValid": true,
  "confidenceScore": 0.984
}`}
              </pre>
            ) : isPcap ? (
              <div className="space-y-2 w-full text-slate-400 text-[11px]">
                <div className="text-cyan-400 font-bold">[PCAP PACKET TRACE SUMMARY]</div>
                <div>Packet #001: 192.168.10.42:443 -&gt; 104.22.14.99:8545 (JSON-RPC eth_sendRawTransaction)</div>
                <div>Packet #002: TLS v1.3 Handshake Zero-Knowledge Deposit Key Broadcast</div>
                <div>Packet #003: Payload size: 4,096 bytes • Hash match verified</div>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <FileText className="w-10 h-10 text-cyan-400 mx-auto" />
                <div className="text-sm font-semibold text-white">Court Exhibit Document Preview</div>
                <div className="text-[11px] text-slate-400">SHA-256 seal valid. File encrypted with INTERPOL Key 4096-bit RSA.</div>
              </div>
            )}
          </div>

          {/* Metadata Section */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400">Uploaded Date</span>
              <div className="font-mono text-slate-200 mt-0.5">{item.timestamp}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400">File Custodian</span>
              <div className="font-semibold text-slate-200 mt-0.5">{item.custodian}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 col-span-2">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>Cryptographic SHA-256 Digest</span>
                <button onClick={handleCopyHash} className="text-cyan-400 hover:underline">
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="font-mono text-[10px] text-cyan-300 truncate mt-0.5">{item.sha256}</div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Chain of Custody Signature Verified
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
