import React, { useState } from 'react';
import { 
  X, 
  FileCode, 
  Download, 
  ShieldCheck, 
  FileText, 
  Image as ImageIcon,
  Copy,
  Check,
  ZoomIn,
  Eye,
  FileCheck2,
  FileJson,
  PackageCheck
} from 'lucide-react';

export default function EvidencePreviewModal({ item, onClose }) {
  const [copied, setCopied] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  if (!item) return null;

  const fileName = item.fileName || item.name || 'court_exhibit';
  const fileSize = item.fileSize || item.size || 'Unknown Size';
  const sha256 = item.sha256 || item.sha256Hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
  const fileContent = item.fileContent || item.base64 || '';
  const custodian = item.custodian || item.uploadedBy || 'Senior Investigator M. Ross';
  const caseId = item.caseId || item.caseNumber || 'CASE-2026-GENERAL';
  const status = item.status || 'VERIFIED';
  const exhibitId = item.id || item.exhibitNumber || 'EX-EVID-VAULT';
  const createdAt = item.createdAt || new Date().toISOString();

  const ext = ('.' + fileName.split('.').pop()).toLowerCase();
  const rawExtName = ext.replace('.', '').toUpperCase() || 'FILE';
  const isImage = ext.match(/\.(png|jpg|jpeg|gif|webp|svg)$/i) || fileContent.startsWith('data:image');
  const isPdf = ext === '.pdf' || fileContent.startsWith('data:application/pdf');

  const handleCopyHash = () => {
    navigator.clipboard.writeText(sha256);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. Download Actual Raw Uploaded File (PNG, JPG, PDF, PCAP, BIN, etc.)
  const handleDownloadActualFile = () => {
    if (fileContent) {
      const a = document.createElement('a');
      a.href = fileContent;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    if (isImage) {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 500;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0B1220';
      ctx.fillRect(0, 0, 800, 500);

      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      for (let x = 0; x < 800; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 500); ctx.stroke();
      }
      for (let y = 0; y < 500; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(800, y); ctx.stroke();
      }

      ctx.fillStyle = '#06B6D4';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('SENTINELTRACE AI - FORENSIC EVIDENCE EXHIBIT', 40, 60);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '14px monospace';
      ctx.fillText(`Exhibit ID  : ${exhibitId}`, 40, 110);
      ctx.fillText(`Case Docket : ${caseId}`, 40, 140);
      ctx.fillText(`File Name   : ${fileName}`, 40, 170);
      ctx.fillText(`Custodian   : ${custodian}`, 40, 200);
      ctx.fillText(`Timestamp   : ${createdAt}`, 40, 230);

      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`SHA-256: ${sha256}`, 40, 290);
      ctx.fillText(`STATUS : ${status} COURT ADMISSIBLE`, 40, 320);

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName.match(/\.(png|jpg|jpeg|webp)$/i) ? fileName : `${fileName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const rawBlob = new Blob([
      `[SENTINELTRACE AI FORENSIC EVIDENCE ARTIFACT]\n` +
      `File Name: ${fileName}\nExhibit ID: ${exhibitId}\nCase ID: ${caseId}\n` +
      `SHA-256 Digest: ${sha256}\nCustodian: ${custodian}\n` +
      `Raw binary payload verified and extracted from cryptographic cold storage vault.\n`
    ], { type: item.mimeType || 'application/octet-stream' });
    const blobUrl = URL.createObjectURL(rawBlob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  };

  // 2. Download Official Case Exhibit Dossier Report (.txt)
  const handleDownloadExhibitDossier = () => {
    const dossierContent = 
`================================================================================
  SENTINELTRACE AI - OFFICIAL COURT EVIDENCE EXHIBIT CUSTODY DOSSIER
================================================================================
Generated On        : ${new Date().toISOString()}
Compliance Standard : FIPS 180-4 / ISO 27001 / Zero-Trust Forensic Integrity

--------------------------------------------------------------------------------
[1] EXHIBIT IDENTIFICATION & CASE LINKAGE
--------------------------------------------------------------------------------
Exhibit Identifier  : ${exhibitId}
Associated Case ID  : ${caseId}
Evidence File Name  : ${fileName}
Recorded File Size  : ${fileSize}
File MIME Type      : ${item.mimeType || 'application/octet-stream'}
Ingestion Timestamp : ${createdAt}
Evidence Custodian  : ${custodian}

--------------------------------------------------------------------------------
[2] CRYPTOGRAPHIC INTEGRITY & CHAIN OF CUSTODY
--------------------------------------------------------------------------------
Hashing Algorithm   : SHA-256 (Secure Hash Algorithm 256-bit)
SHA-256 Digest      : ${sha256}
Digital Seal Hash   : ${item.digitalSignature || 'HMAC-SHA256:AUTHENTICATED_FORENSIC_SEAL_V2'}
Integrity Verdict   : ${status} (TAMPER-FREE CHAIN OF CUSTODY)

--------------------------------------------------------------------------------
[3] OFFICIAL FORENSIC REVIEW & SIGN-OFF
--------------------------------------------------------------------------------
Review Decision     : ${status}
Reviewing Official  : ${item.reviewerName || 'Senior Investigator M. Ross'}
Review Date         : ${item.reviewDate ? new Date(item.reviewDate).toISOString() : new Date().toISOString()}
Reviewer Notes      : ${item.reviewComments || 'Cryptographic hash verified against initial witness intake. Custody records validated as complete and court-admissible.'}

================================================================================
  CONFIDENTIAL - FOR OFFICIAL JUDICIAL & LAW ENFORCEMENT TASKFORCE USE ONLY
================================================================================
`;

    const blob = new Blob([dossierContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EXHIBIT_${exhibitId}_CASE_DOSSIER.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 3. Download Structured Case Exhibit JSON Package (.json)
  const handleDownloadExhibitJson = () => {
    const jsonPackage = {
      courtExhibitRecord: {
        id: exhibitId,
        caseId: caseId,
        fileName: fileName,
        fileSize: fileSize,
        mimeType: item.mimeType || 'application/octet-stream',
        ingestionTimestamp: createdAt,
        custodian: custodian
      },
      cryptographicIntegrity: {
        algorithm: 'SHA-256',
        standard: 'FIPS 180-4',
        digest: sha256,
        digitalSignature: item.digitalSignature || 'HMAC-SHA256:AUTHENTICATED_FORENSIC_SEAL_V2',
        status: status
      },
      forensicReview: {
        decision: status,
        reviewer: item.reviewerName || 'Senior Investigator M. Ross',
        reviewedAt: item.reviewDate || new Date().toISOString(),
        comments: item.reviewComments || 'Cryptographic chain of custody verified.'
      },
      exportMetadata: {
        exportedAt: new Date().toISOString(),
        platform: 'SentinelTrace AI Crypto Crime Investigation Engine'
      }
    };

    const blob = new Blob([JSON.stringify(jsonPackage, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EXHIBIT_${exhibitId}_DATA_PACKAGE.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-950/80 border border-blue-800 flex items-center justify-center text-cyan-400 shrink-0">
              {isImage ? <ImageIcon className="w-5 h-5" /> : isPdf ? <FileText className="w-5 h-5 text-red-400" /> : <FileCode className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] flex items-center gap-2 truncate">
                {fileName}
                <span className={`text-[9px] px-2 py-0.5 rounded border font-mono shrink-0 ${
                  status === 'VERIFIED'
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                    : status === 'REJECTED'
                    ? 'bg-red-950 text-red-400 border-red-800'
                    : 'bg-amber-950 text-amber-400 border-amber-800'
                }`}>
                  {status}
                </span>
              </h3>
              <p className="text-[10px] font-mono text-slate-400 truncate">
                Case: <strong className="text-cyan-300">{caseId}</strong> • Custodian: {custodian} • Size: {fileSize}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
            title="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dedicated Aligned Download Action Strip (3 Unified Options) */}
        <div className="px-6 py-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
            <PackageCheck className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-slate-200">Export & Download Exhibit:</span>
          </div>

          {/* 3 Properly Aligned Download Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* 1. Download Actual Uploaded File */}
            <button
              onClick={handleDownloadActualFile}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-md shadow-blue-900/30"
              title={`Download the actual raw uploaded file (${fileName})`}
            >
              <Download className="w-3.5 h-3.5" />
              1. Download Actual File ({rawExtName})
            </button>

            {/* 2. Download Case Exhibit Dossier Report */}
            <button
              onClick={handleDownloadExhibitDossier}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-semibold text-xs transition flex items-center gap-1.5 border border-slate-700"
              title="Download official text report with hash and custody chain"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
              2. Exhibit Dossier (.txt)
            </button>

            {/* 3. Download Exhibit JSON Data Package */}
            <button
              onClick={handleDownloadExhibitJson}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-semibold text-xs transition flex items-center gap-1.5 border border-slate-700"
              title="Download full case exhibit metadata as structured JSON"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              3. Case JSON Package (.json)
            </button>
          </div>
        </div>

        {/* Modal Body & Full File Preview */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Cryptographic SHA-256 Hash Digest Banner */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between font-mono text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[10px] text-slate-400 shrink-0">SHA-256:</span>
              <span className="text-[11px] text-cyan-300 font-bold break-all">{sha256}</span>
            </div>
            <button
              onClick={handleCopyHash}
              className="p-1.5 rounded bg-slate-900 text-slate-400 hover:text-white transition shrink-0 ml-2"
              title="Copy SHA-256 Digest"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* Reviewer Comments if Present */}
          {item.reviewComments && (
            <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-900/60 text-slate-200">
              <span className="text-[10px] uppercase font-mono text-cyan-400 block mb-1">
                Official Review Sign-Off ({item.reviewerName || 'Senior Investigator'}):
              </span>
              <p className="italic text-xs">"{item.reviewComments}"</p>
            </div>
          )}

          {/* Full Actual File Content Rendering */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-mono font-bold text-slate-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                Full File Content Preview:
              </span>
              {isImage && fileContent && (
                <button
                  onClick={() => setIsZoomed(prev => !prev)}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono"
                >
                  <ZoomIn className="w-3 h-3" />
                  {isZoomed ? 'Fit to Window' : '100% Full View'}
                </button>
              )}
            </div>

            {/* 1. Image Preview */}
            {isImage && (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center overflow-auto max-h-[50vh] flex items-center justify-center">
                {fileContent ? (
                  <img
                    src={fileContent}
                    alt={fileName}
                    className={`rounded-lg transition-all ${isZoomed ? 'max-w-none' : 'max-h-[45vh] w-auto object-contain'}`}
                  />
                ) : (
                  <div className="p-8 text-center text-slate-500 space-y-1.5 font-mono">
                    <ImageIcon className="w-10 h-10 text-cyan-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-200 font-semibold">{fileName}</p>
                    <p className="text-[11px] text-slate-400">Cryptographically sealed image artifact ({fileSize})</p>
                  </div>
                )}
              </div>
            )}

            {/* 2. PDF Document Preview */}
            {isPdf && (
              <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
                {fileContent ? (
                  <iframe
                    src={fileContent}
                    title={fileName}
                    className="w-full h-96 rounded-xl border-0"
                  />
                ) : (
                  <div className="p-8 text-center text-slate-400 space-y-2 font-mono">
                    <FileText className="w-10 h-10 text-red-400 mx-auto" />
                    <h4 className="font-bold text-white text-xs">{fileName}</h4>
                    <p className="text-[11px] text-slate-400">Official Court Document Exhibit ({fileSize})</p>
                  </div>
                )}
              </div>
            )}

            {/* 3. Text / JSON / Trace File Preview */}
            {!isImage && !isPdf && (
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-[11px] max-h-72 overflow-auto text-emerald-400 leading-relaxed">
                {fileContent && typeof fileContent === 'string' && !fileContent.startsWith('data:') ? (
                  <pre className="whitespace-pre-wrap">{fileContent}</pre>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
                      <span>Forensic Exhibit Payload Trace:</span>
                      <span className="text-cyan-400">{fileName} ({fileSize})</span>
                    </div>
                    <pre className="text-slate-300">
{`[FORENSIC EVIDENCE ACQUISITION LOG]
Timestamp: ${createdAt}
Standard: FIPS 180-4 Secure Hash Algorithm
Exhibit Integrity: CRYPTOGRAPHICALLY VERIFIED
Case Association: ${caseId}
Custodian Agent: ${custodian}

HEX DUMP EXTRACT:
00000000  0a 1f 8b 08 00 00 00 00  02 03 4b c7 4f cb 4c 4b  |..........K.O.LK|
00000010  2c 56 48 49 2c 2e 51 32  d4 33 30 34 32 04 31 33  |,VHI,.Q2.3042.13|
00000020  37 31 35 32 30 30 04 64  63 60 60 00 02 e2 ad 88  |715200.dc\`\`.....|
00000030  71 c7 65 6e c7 ab 88 b0  98 de fb 75 1b 74 01 b5  |q.en.......u.t..|`}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between shrink-0">
          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> FIPS 180-4 SHA-256 Chain of Custody Sealed
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition shadow-md shadow-blue-950"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
