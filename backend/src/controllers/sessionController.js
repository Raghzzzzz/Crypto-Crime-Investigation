export const activeSessionsStore = [
  {
    id: 'SES-9901',
    userId: 'USR-0001',
    device: 'Workstation Terminal Alpha (Win 11)',
    browser: 'Chrome 126.0 Enterprise',
    ip: '192.168.10.42',
    loginTime: '2026-08-05 08:30 UTC',
    lastActivity: 'Just now',
    current: true
  }
];

export const getSessions = (req, res) => {
  res.json({ success: true, data: activeSessionsStore });
};

export const terminateSession = (req, res) => {
  const { id } = req.params;
  const index = activeSessionsStore.findIndex(s => s.id === id);
  if (index !== -1) {
    activeSessionsStore.splice(index, 1);
  }
  res.json({ success: true, message: `Session ${id} terminated` });
};
