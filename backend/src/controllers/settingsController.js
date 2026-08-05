let settingsStore = {
  theme: 'dark',
  language: 'en',
  timezone: 'UTC',
  twoFactor: true,
  etherscanKey: 'ETH_API_KEY_8829910029381029381',
  bitcoinKey: 'BTC_NODE_KEY_99201928471029',
  notifications: {
    email: true,
    push: true,
    investigationAlerts: true,
    reportNotifications: true
  },
  health: {
    blockchainRpc: 'UP (14ms)',
    postgresDb: 'UP (4ms)',
    neo4jGraph: 'UP (8ms)',
    aiEngine: 'UP (32ms)'
  }
};

export const getSettings = (req, res) => {
  res.json({ success: true, data: settingsStore });
};

export const updateSettings = (req, res) => {
  settingsStore = { ...settingsStore, ...req.body };
  res.json({ success: true, data: settingsStore, message: 'Settings updated successfully' });
};

export const updateTheme = (req, res) => {
  const { theme } = req.body;
  if (theme) settingsStore.theme = theme;
  res.json({ success: true, theme: settingsStore.theme });
};

export const updateSecurity = (req, res) => {
  const { twoFactor } = req.body;
  if (typeof twoFactor === 'boolean') settingsStore.twoFactor = twoFactor;
  res.json({ success: true, twoFactor: settingsStore.twoFactor });
};

export const updateSession = (req, res) => {
  res.json({ success: true, message: 'Session configuration updated' });
};
