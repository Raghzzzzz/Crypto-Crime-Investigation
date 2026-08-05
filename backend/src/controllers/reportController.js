let reportsStore = [
  {
    id: 'REP-2026-9921',
    caseId: 'CASE-2026-8821',
    title: 'Comprehensive FIU Forensic Asset Recovery Report - Tornado Cash Flow',
    author: 'Agent Sarah Connor (FIU-04)',
    date: '2026-07-23 14:30 UTC',
    status: 'FINAL',
    classification: 'TOP SECRET // FIU COURT EXHIBIT',
    type: 'Court Admissible PDF',
    pages: 24,
    size: '8.4 MB'
  },
  {
    id: 'REP-2026-8840',
    caseId: 'CASE-2026-7940',
    title: 'Hydra Market Darknet Vendor Cluster Topology Analysis',
    author: 'Det. Marcus Vance (Cyber-Dep)',
    date: '2026-07-23 10:15 UTC',
    status: 'FINAL',
    classification: 'CONFIDENTIAL // LAW ENFORCEMENT ONLY',
    type: 'Analytical Briefing JSON',
    pages: 14,
    size: '3.1 MB'
  },
  {
    id: 'REP-2026-7702',
    caseId: 'CASE-2026-6302',
    title: 'LockBit Ransomware Extortion Wallet Seizure Warrant Affidavit',
    author: 'Agent David Ross (INTERPOL)',
    date: '2026-07-22 17:00 UTC',
    status: 'DRAFT',
    classification: 'RESTRICTED EVIDENCE',
    type: 'Affidavit Summary PDF',
    pages: 18,
    size: '5.6 MB'
  }
];

export const getReports = (req, res) => {
  res.json({ success: true, data: reportsStore });
};

export const getReportById = (req, res) => {
  const { id } = req.params;
  const item = reportsStore.find(r => r.id === id);
  if (!item) return res.status(404).json({ success: false, message: 'Report not found' });
  res.json({ success: true, data: item });
};

export const generateReport = (req, res) => {
  const { caseId, title, author } = req.body;
  const newReport = {
    id: `REP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    caseId: caseId || 'CASE-2026-8821',
    title: title || 'Automated AI Forensic Investigation Briefing',
    author: author || 'Agent Sarah Connor (FIU-04)',
    date: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    status: 'FINAL',
    classification: 'TOP SECRET // COURT ADMISSIBLE',
    type: 'Court Admissible PDF',
    pages: 12,
    size: '4.2 MB'
  };
  reportsStore.unshift(newReport);
  res.status(201).json({ success: true, data: newReport, message: 'Court Dossier Report generated successfully.' });
};

export const exportReport = (req, res) => {
  const { id, format } = req.body;
  res.json({
    success: true,
    downloadUrl: `/downloads/reports/${id || 'REP-2026-9921'}.${format || 'pdf'}`,
    message: `Report ${id} exported as ${format?.toUpperCase() || 'PDF'}`
  });
};
