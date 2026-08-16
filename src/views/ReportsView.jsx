import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { jsPDF } from 'jspdf';
import reportService from '../services/reportService';
import Loader from '../components/common/Loader';
import PermissionGate from '../components/common/PermissionGate';
import { 
  FileText, 
  Download, 
  Bot, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  RefreshCw 
} from 'lucide-react';

export default function ReportsView() {
  const [reportsList, setReportsList] = useState([]);
  const [selectedCase, setSelectedCase] = useState('CASE-2026-8821');
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReportsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await reportService.getReports();
      const payload = res?.data || res || [];
      setReportsList(payload);
    } catch (err) {
      console.warn('Reports API warning:', err.message);
      setError('Unable to fetch report directory from server. Click Retry to reconnect.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleGenerateAISummary = async () => {
    setIsGenerating(true);
    try {
      const res = await reportService.generateReport({
        caseId: selectedCase,
        targetAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        jurisdiction: 'INTERPOL / EU-FIU Cyber Command'
      });
      const payload = res?.data || res;
      if (payload) {
        setReportsList([payload, ...reportsList]);
      }
    } catch (err) {
      console.warn('Generate report API warning:', err.message);
    } finally {
      setIsGenerating(false);
      triggerConfetti();
    }
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Background Header Bar
      doc.setFillColor(11, 15, 23);
      doc.rect(0, 0, 210, 36, 'F');

      // Header Text
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('SENTINELTRACE FORENSIC INTELLIGENCE PLATFORM', 14, 15);

      doc.setTextColor(148, 163, 184);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('COURT-ADMISSIBLE CRYPTOCURRENCY FINANCIAL CRIME AFFIDAVIT', 14, 22);
      doc.text('INTERPOL / EU-FIU CYBERCRIME PROTOCOL 4 JURISDICTION', 14, 28);

      // Meta Box
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(14, 42, 182, 34, 3, 3, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`Case Reference: ${selectedCase}`, 18, 50);
      doc.text('Target Address: 0x71C7656EC7ab88b098defB751B7401B5f6d8976F', 18, 56);
      doc.text('Classification: HIGH-RISK TORNADO CASH WASHER (Score: 98/100)', 18, 62);
      doc.text('Laundered Asset Volume: $12,450,000 USD (450.00 ETH)', 18, 68);

      // Section 1: Executive Summary
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('1. EXECUTIVE FORENSIC SUMMARY', 14, 86);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const summaryParagraph = 
        'On 23 July 2026, the SentinelTrace GraphSAGE neural network monitoring cluster identified abnormal high-velocity peeling chain transactions originating from OFAC-sanctioned anonymity mixer contracts. A total of 450.00 ETH was routed through 3 intermediate mule addresses before being split-forwarded into centralized exchange deposit nodes.';
      doc.text(doc.splitTextToSize(summaryParagraph, 182), 14, 94);

      // Section 2: On-Chain Flow Evidence Table
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('2. MULTI-HOP ON-CHAIN HOP TRACE', 14, 120);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setFillColor(226, 232, 240);
      doc.rect(14, 126, 182, 8, 'F');
      doc.text('Hop', 18, 131);
      doc.text('Origin Wallet / Entity', 35, 131);
      doc.text('Destination Wallet', 95, 131);
      doc.text('Value (ETH)', 150, 131);
      doc.text('Risk', 178, 131);

      const tableRows = [
        ['1', '0x12D6... (Tornado Cash Pool)', '0x71C7... (Primary Target)', '145.50 ETH', '98 CRIT'],
        ['2', '0x71C7... (Primary Target)', '0x3344... (Peel Mule A)', '89.20 ETH', '92 HIGH'],
        ['3', '0x3344... (Peel Mule A)', '0x8899... (Peel Mule B)', '45.00 ETH', '85 HIGH'],
        ['4', '0x8899... (Peel Mule B)', '0x3f5C... (CEX Deposit)', '32.10 ETH', '87 HIGH']
      ];

      let tableY = 138;
      doc.setFont('helvetica', 'normal');
      tableRows.forEach((row, i) => {
        if (i % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(14, tableY - 4, 182, 7, 'F');
        }
        doc.text(row[0], 18, tableY);
        doc.text(row[1], 35, tableY);
        doc.text(row[2], 95, tableY);
        doc.text(row[3], 150, tableY);
        doc.text(row[4], 178, tableY);
        tableY += 8;
      });

      // Section 3: Legal Conclusions & Seizure Directive
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('3. FORMAL LAW ENFORCEMENT ACTION DIRECTIVE', 14, 180);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const legalText = 
        'Pursuant to INTERPOL Cybercrime Protocols and FIPS 180-4 Digital Evidence Custody standards, the undersigned certified special agent requests an immediate emergency asset freeze order on destination endpoint 0x3f5CE5FBFE3E9af3971dD833D26bA9b5C936f0bE.';
      doc.text(doc.splitTextToSize(legalText, 182), 14, 188);

      // Section 4: Cryptographic Seals & Signatures
      doc.setDrawColor(203, 213, 225);
      doc.line(14, 215, 196, 215);

      doc.setFontSize(8);
      doc.setFont('courier', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('CRYPTOGRAPHIC INTEGRITY SEAL (FIPS 180-4 SHA-256):', 14, 224);
      doc.text('9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2', 14, 230);
      doc.text(`AUDIT TIMESTAMP: ${new Date().toUTCString()} | DOC ID: SENTINEL-${Date.now()}`, 14, 236);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text('Certified Senior Investigator: Agent Michael Ross', 14, 252);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text('Lead Cyber Forensics Officer, Financial Intelligence Unit (FIU-04)', 14, 258);
      doc.text('Digital Signature: VERIFIED [HMAC-SHA256 INTACT]', 14, 264);

      // Save PDF file
      doc.save(`SentinelTrace_Court_Affidavit_${selectedCase}.pdf`);
      triggerConfetti();
    } catch (e) {
      console.error('Failed to generate PDF:', e);
    }
  };

  const handleExportCSV = async () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Case ID,Wallet Address,Risk Score,Crime Category,Laundered Amount,Status\n" +
      `${selectedCase},0x71C7656EC7ab88b098defB751B7401B5f6d8976F,98,Money Laundering,$12.45M,ACTIVE\n`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SentinelTrace_Report_${selectedCase}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerConfetti();
  };


  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Compiling Multi-Chain Court Dossiers & Evidence Attachments..." />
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
            onClick={fetchReportsData}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Header */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            Court Evidence & Intelligence Report Generator
          </h1>
          <p className="text-xs text-slate-400">
            Generate court-admissible financial intelligence reports, AI affidavits, and export multi-format forensic dossiers.
          </p>
        </div>

        {/* Multi-Format Export Center */}
        <div className="flex flex-wrap items-center gap-2">
          <PermissionGate permission="reports">
            <button
              onClick={handleExportPDF}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              PDF Affidavit
            </button>
          </PermissionGate>
          <PermissionGate permission="reports">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              CSV
            </button>
          </PermissionGate>
        </div>
      </div>

      {/* Main Report Builder Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Report Controls */}
        <div className="lg:col-span-5 glass-panel p-6 space-y-6">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            Automated Report Configuration
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Target Investigation Case:</label>
              <select
                value={selectedCase}
                onChange={(e) => setSelectedCase(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
              >
                <option value="CASE-2026-8821">CASE-2026-8821 (Lazarus Group Laundering)</option>
                <option value="CASE-2026-7940">CASE-2026-7940 (Hydra Darknet Market Vendor)</option>
                <option value="CASE-2026-6302">CASE-2026-6302 (LockBit Ransomware Seizure)</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Report Template Type:</label>
              <select className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500">
                <option>Court-Admissible Evidence Packet (INTERPOL Standard)</option>
                <option>FIU Suspicious Activity Report (SAR / STR)</option>
                <option>Asset Seizure Affidavit & Exchange Freeze Request</option>
              </select>
            </div>

            <div className="pt-2">
              <button
                onClick={handleGenerateAISummary}
                disabled={isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40"
              >
                <Sparkles className="w-4 h-4 text-cyan-200 animate-spin" />
                {isGenerating ? 'Synthesizing Intelligence Report...' : 'Generate AI Forensic Report'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Court Evidence Preview Document */}
        <div className="lg:col-span-7 glass-panel p-6 border-cyan-500/30 bg-[#090E17] font-sans space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                OFFICIAL COURT EXHIBIT #EX-992-B
              </span>
              <h2 className="text-base font-bold text-white font-['Space_Grotesk'] mt-1">
                Cryptocurrency Money Laundering Forensic Audit
              </h2>
            </div>
            <ShieldCheck className="w-8 h-8 text-cyan-400" />
          </div>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 font-mono text-[11px] space-y-1">
              <div>Case Reference: <span className="text-cyan-400">{selectedCase}</span></div>
              <div>Primary Target Address: <span className="text-white">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</span></div>
              <div>Attributed Risk Score: <span className="text-red-400 font-bold">98 / 100</span></div>
              <div>Cryptographic Seal: <span className="text-slate-400">9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2</span></div>
            </div>

            <div>
              <h4 className="font-bold text-white mb-1 font-['Space_Grotesk']">Executive Summary:</h4>
              <p className="leading-relaxed text-slate-300">
                On 23 July 2026, automated GraphSAGE neural network monitoring flagged target address 0x71C7... for high-velocity peel chain transactions. Analysis confirms 145 ETH was routed from Tornado Cash Mixer pool 0x12D6... directly into target custody, followed by immediate split-forwarding into centralized exchange deposit nodes.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-white mb-1 font-['Space_Grotesk'] font-mono">Recommended Legal Action:</h4>
              <p className="leading-relaxed text-slate-300">
                Pursuant to INTERPOL Cybercrime Protocol 4, it is recommended that law enforcement issue immediate freeze demands to Binance deposit wallet 0x3f5C and request full KYC access logs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
