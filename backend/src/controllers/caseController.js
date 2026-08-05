let casesStore = [
  { id: 'CASE-2026-8821', wallet: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', crimeType: 'Money Laundering', status: 'ACTIVE', risk: 'CRITICAL', investigator: 'Agent Sarah Connor (FIU-04)', lastUpdated: '12 mins ago', amount: '$14.2M' },
  { id: 'CASE-2026-7940', wallet: '1Lbc9g52v78m2E543n8u190Vn7B1z3q1', crimeType: 'Darknet Vendor', status: 'IN REVIEW', risk: 'HIGH', investigator: 'Det. Marcus Vance (Cyber-Dep)', lastUpdated: '1 hour ago', amount: '$8.5M' },
  { id: 'CASE-2026-6302', wallet: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', crimeType: 'Ransomware (LockBit)', status: 'SEIZED', risk: 'HIGH', investigator: 'Agent David Ross (INTERPOL)', lastUpdated: '3 hours ago', amount: '$4.1M' },
  { id: 'CASE-2026-5119', wallet: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', crimeType: 'Sanction Evasion', status: 'PENDING ACTION', risk: 'CRITICAL', investigator: 'Analyst Elena Rostova (EU-FIU)', lastUpdated: '5 hours ago', amount: '$29.0M' }
];

export const getCases = (req, res) => {
  res.json({ success: true, data: casesStore });
};

export const getCaseById = (req, res) => {
  const { id } = req.params;
  const item = casesStore.find(c => c.id === id);
  if (!item) return res.status(404).json({ success: false, message: 'Case file not found' });
  res.json({ success: true, data: item });
};

export const createCase = (req, res) => {
  const { wallet, crimeType, risk, investigator, amount } = req.body;
  const newCase = {
    id: `CASE-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    wallet: wallet || '0x71C7...976F',
    crimeType: crimeType || 'Money Laundering',
    status: 'ACTIVE',
    risk: risk || 'CRITICAL',
    investigator: investigator || 'Agent Sarah Connor (FIU-04)',
    lastUpdated: 'Just now',
    amount: amount || '$5.0M'
  };
  casesStore.unshift(newCase);
  res.status(201).json({ success: true, data: newCase });
};

export const updateCase = (req, res) => {
  const { id } = req.params;
  const index = casesStore.findIndex(c => c.id === id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Case file not found' });

  casesStore[index] = { ...casesStore[index], ...req.body, lastUpdated: 'Just now' };
  res.json({ success: true, data: casesStore[index] });
};

export const deleteCase = (req, res) => {
  const { id } = req.params;
  casesStore = casesStore.filter(c => c.id !== id);
  res.json({ success: true, message: `Case ${id} archived and purged` });
};
