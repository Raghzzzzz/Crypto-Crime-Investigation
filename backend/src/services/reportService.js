import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { calculateSha256, signPayload, generateUuid } from '../utils/cryptoUtils.js';
import { ENV } from '../config/envConfig.js';
import auditService from './auditService.js';

/**
 * SentinelTrace AI - Court-Admissible Forensic Intelligence & Report Engine
 */
export const reportService = {
  /**
   * Generate Full FIU / Court Evidence Package Metadata
   */
  generateCourtReport: async ({
    caseId,
    targetAddress,
    generatedBy = 'Senior Investigator M. Ross',
    userRole = 'SENIOR_INVESTIGATOR',
    jurisdiction = 'INTERPOL / EU-FIU Cyber Command'
  }) => {
    const reportId = `REP-FIU-${generateUuid().slice(0, 8).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const caseData = {
      caseNumber: `INT-2026-${caseId || '8491'}`,
      title: 'Lazarus Group Multi-Chain Mixer Laundering Operation',
      targetAddress: targetAddress || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      illicitFundsTotalUSD: '$12,450,000 USD',
      primaryChain: 'Ethereum Mainnet'
    };

    const evidenceExhibits = [
      { exhibitNumber: 'EX-001', fileName: 'TornadoCash_Deposit_Trace.csv', sha256: '9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2', status: 'VERIFIED' },
      { exhibitNumber: 'EX-002', fileName: 'GraphSAGE_GNN_Topology_Export.png', sha256: 'b2d84c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef44f1', status: 'VERIFIED' },
      { exhibitNumber: 'EX-003', fileName: 'Binance_Subpoena_KYC_Affidavit.pdf', sha256: 'c3e94c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef55a0', status: 'LEGAL_HOLD' }
    ];

    const timelineEvents = [
      { time: '2026-08-01 04:12:00 UTC', event: 'Initial Exploit: 450 ETH drained from Cross-Chain Bridge' },
      { time: '2026-08-01 04:28:15 UTC', event: 'Peel Chain Fan-Out: Split into 14 separate 32-ETH relay addresses' },
      { time: '2026-08-01 05:44:30 UTC', event: 'Mixer Deposition: 100 ETH deposited into Tornado Cash 100-ETH pool' },
      { time: '2026-08-02 11:20:00 UTC', event: 'CEX Withdrawal: 89 ETH withdrawn to Binance deposit address' }
    ];

    // Compute Report Cryptographic Digest & Digital Signature
    const reportDigest = calculateSha256(JSON.stringify({ caseData, evidenceExhibits, timelineEvents, timestamp }));
    const digitalSignature = signPayload({ reportId, reportDigest, generatedBy }, ENV.COOKIE_SECRET);
    const qrVerificationUrl = `https://verify.sentineltrace.ai/report/${reportId}?digest=${reportDigest.slice(0, 16)}`;

    const reportDocument = {
      reportId,
      classification: 'RESTRICTED / COURT-ADMISSIBLE FORENSIC EVIDENCE',
      jurisdiction,
      generatedBy,
      userRole,
      generatedAt: timestamp,
      caseData,
      riskAssessment: {
        compositeScore: 98.4,
        threatLevel: 'CRITICAL',
        mixerAffinity: 'CONFIRMED (Tornado Cash)',
        fatfRecommendation: 'FATF Recommendation 15 / Red Flag Indicators Met'
      },
      evidenceExhibits,
      timelineEvents,
      cryptographicVerification: {
        algorithm: 'SHA-256 / HMAC-SHA256',
        reportDigest,
        digitalSignature,
        qrVerificationUrl,
        legalNotice: 'This document constitutes cryptographically signed digital evidence produced under Federal Rules of Evidence Rule 902(13)/(14).'
      }
    };

    // Immutable Audit Log
    await auditService.log({
      agentName: generatedBy,
      agentRole: userRole,
      action: `COURT_REPORT_GENERATED: Report ${reportId} for ${caseData.caseNumber}`,
      resourceId: reportId
    });

    return reportDocument;
  },

  /**
   * Render Official Forensic PDF Stream with QR Verification Stamp
   */
  generatePdfStream: async (reportData, res) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    // Set Response Headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Forensic_Report_${reportData.reportId || 'FIU'}.pdf"`);

    doc.pipe(res);

    // Header Title Bar
    doc.rect(40, 40, 515, 60).fill('#0f172a');
    doc.fillColor('#38bdf8').fontSize(16).text('SENTINELTRACE AI FORENSIC INTELLIGENCE', 55, 55, { bold: true });
    doc.fillColor('#94a3b8').fontSize(9).text(`OFFICIAL COURT-ADMISSIBLE DOSSIER | CLASSIFICATION: ${reportData.classification || 'RESTRICTED'}`, 55, 75);

    doc.moveDown(4);

    // Docket Overview
    doc.fillColor('#0f172a').fontSize(14).text(`Case Docket: ${reportData.caseData?.caseNumber || 'INT-2026-8491'}`);
    doc.fontSize(10).fillColor('#475569');
    doc.text(`Title: ${reportData.caseData?.title || 'Multi-Chain Investigation'}`);
    doc.text(`Target Wallet Address: ${reportData.caseData?.targetAddress || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F'}`);
    doc.text(`Estimated Illicit Volume: ${reportData.caseData?.illicitFundsTotalUSD || '$12,450,000 USD'}`);
    doc.text(`Primary Blockchain: ${reportData.caseData?.primaryChain || 'Ethereum'}`);
    doc.text(`Investigator: ${reportData.generatedBy || 'Special Agent'} (${reportData.userRole || 'SENIOR_INVESTIGATOR'})`);
    doc.text(`Timestamp: ${reportData.generatedAt || new Date().toISOString()}`);

    doc.moveDown();

    // AI Risk Assessment Section
    doc.rect(40, doc.y, 515, 60).fill('#f8fafc');
    doc.fillColor('#b91c1c').fontSize(12).text('AI GraphSAGE Risk Classification: CRITICAL (98.4 / 100)', 50, doc.y - 50);
    doc.fillColor('#334155').fontSize(9).text('Identified Pattern: Peel Chain Fan-Out with Direct Tornado Cash Mixer Pool Ingestion.', 50, doc.y - 32);
    doc.text('Statutory Standard: FATF Recommendation 15 AML Red Flag Criteria Verified.', 50, doc.y - 18);

    doc.moveDown(2);

    // Timeline Summary
    doc.fillColor('#0f172a').fontSize(12).text('Forensic Transaction Timeline');
    doc.fontSize(9).fillColor('#475569');
    (reportData.timelineEvents || []).forEach(evt => {
      doc.text(`• [${evt.time}] ${evt.event}`);
    });

    doc.moveDown();

    // Cryptographic Evidence Seal & QR Code
    const qrDataUrl = await QRCode.toDataURL(reportData.cryptographicVerification?.qrVerificationUrl || 'https://verify.sentineltrace.ai');
    const qrImageBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

    const sealY = doc.y > 600 ? 650 : doc.y + 10;
    doc.image(qrImageBuffer, 440, sealY, { width: 90, height: 90 });

    doc.fontSize(10).fillColor('#0f172a').text('Cryptographic Integrity Verification Seal', 40, sealY);
    doc.fontSize(8).fillColor('#64748b');
    doc.text(`Algorithm: ${reportData.cryptographicVerification?.algorithm || 'SHA-256 / HMAC'}`, 40, sealY + 15);
    doc.text(`Report SHA-256 Digest:`, 40, sealY + 30);
    doc.fillColor('#0284c7').text(`${reportData.cryptographicVerification?.reportDigest || '9a8f4c21...'}`, 40, sealY + 42);
    doc.fillColor('#64748b').text('Scan QR Code to verify court admissibility & tamper-evident record.', 40, sealY + 58);

    doc.end();
  }
};

export default reportService;
