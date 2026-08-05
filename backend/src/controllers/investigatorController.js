import dbService from '../services/dbService.js';

export const getInvestigators = async (req, res) => {
  const users = await dbService.getAllUsers();
  res.json({ success: true, data: users });
};

export const getProfile = async (req, res) => {
  const users = await dbService.getAllUsers();
  res.json({
    success: true,
    data: users[0] || {
      id: 'USR-001',
      employeeId: 'ADM-001',
      badgeNumber: 'INT-4581',
      name: 'Sarah Connor',
      email: 'admin@sentineltrace.ai',
      role: 'ADMIN',
      clearanceLevel: 'Top Secret',
      agency: 'INTERPOL',
      department: 'Federal Cyber Command'
    }
  });
};

export const getActivity = (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'ACT-101', type: 'CASE_ASSIGNMENT', title: 'Assigned to Case CASE-2026-8821', timestamp: '2 hours ago' },
      { id: 'ACT-102', type: 'EVIDENCE_UPLOAD', title: 'Uploaded PCAP Trace EX-992-B', timestamp: '4 hours ago' },
      { id: 'ACT-103', type: 'REPORT_GENERATE', title: 'Generated Court Affidavit REP-2026-9921', timestamp: 'Yesterday' }
    ]
  });
};

export const createInvestigator = async (req, res) => {
  try {
    const newUser = await dbService.createUser(req.body);
    const { passwordHash, ...cleanUser } = newUser;
    res.status(201).json({ success: true, data: cleanUser });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateInvestigator = async (req, res) => {
  const users = await dbService.getAllUsers();
  const user = users.find(u => u.id === req.params.id);
  res.json({ success: true, data: user || users[0] });
};

export const deleteInvestigator = (req, res) => {
  const { id } = req.params;
  res.json({ success: true, message: `Investigator ${id} deactivated` });
};
