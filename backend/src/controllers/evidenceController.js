import { calculateSHA256 } from '../utils/sha256.js';

let evidenceStore = [
  {
    id: 'EX-992-B',
    exhibitId: 'EX-992-B',
    fileName: 'Tornado_Cash_Deposit_Witness_Log.json',
    fileType: 'JSON',
    fileSize: '42.8 KB',
    uploadedBy: 'Agent Sarah Connor',
    uploadDate: '2026-07-23 14:12 UTC',
    caseId: 'CASE-2026-8821',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    status: 'VERIFIED'
  },
  {
    id: 'EX-884-A',
    exhibitId: 'EX-884-A',
    fileName: 'Intercepted_PCAP_Packet_Trace.pcap',
    fileType: 'PCAP',
    fileSize: '12.4 MB',
    uploadedBy: 'Det. Marcus Vance',
    uploadDate: '2026-07-23 12:10 UTC',
    caseId: 'CASE-2026-7940',
    sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
    status: 'ENCRYPTED'
  },
  {
    id: 'EX-771-C',
    exhibitId: 'EX-771-C',
    fileName: 'INTERPOL_Red_Notice_Affidavit.pdf',
    fileType: 'PDF',
    fileSize: '2.8 MB',
    uploadedBy: 'Agent David Ross',
    uploadDate: '2026-07-22 16:45 UTC',
    caseId: 'CASE-2026-6302',
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    status: 'VERIFIED'
  }
];

export const getEvidenceList = (req, res) => {
  res.json({ success: true, data: evidenceStore });
};

export const getEvidenceById = (req, res) => {
  const { id } = req.params;
  const item = evidenceStore.find(e => e.id === id || e.exhibitId === id);
  if (!item) return res.status(404).json({ success: false, message: 'Evidence exhibit not found' });
  res.json({ success: true, data: item });
};

export const uploadEvidence = (req, res) => {
  const { fileName, fileContent, caseId, uploadedBy, fileType, fileSize } = req.body;
  const hash = calculateSHA256(fileContent || `${fileName}-${Date.now()}`);

  const newExhibit = {
    id: `EX-${Math.floor(100 + Math.random() * 900)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    exhibitId: `EX-${Math.floor(100 + Math.random() * 900)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    fileName: fileName || 'Court_Exhibit_File.pdf',
    fileType: fileType || 'PDF',
    fileSize: fileSize || '3.4 MB',
    uploadedBy: uploadedBy || 'Agent Sarah Connor (FIU-04)',
    uploadDate: new Date().toISOString(),
    caseId: caseId || 'CASE-2026-8821',
    sha256: hash,
    status: 'VERIFIED'
  };

  evidenceStore.unshift(newExhibit);

  res.status(201).json({
    success: true,
    data: newExhibit,
    message: 'Court Exhibit successfully uploaded and SHA-256 hash sealed.'
  });
};

export const deleteEvidence = (req, res) => {
  const { id } = req.params;
  evidenceStore = evidenceStore.filter(e => e.id !== id && e.exhibitId !== id);
  res.json({ success: true, message: `Evidence ${id} purged from vault` });
};
