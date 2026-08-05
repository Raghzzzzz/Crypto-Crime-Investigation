export const getWalletByAddress = (req, res) => {
  const { address } = req.params;
  res.json({
    success: true,
    data: {
      address: address || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      balance: '450.85 ETH ($1,577,975.00 USD)',
      blockchain: 'Ethereum Mainnet',
      riskScore: 98,
      category: 'Mixer Obfuscation / Lazarus Group Hop',
      knownTags: ['Tornado.Cash User', 'Peel Chain Lead', 'OFAC Alert'],
      txCount: 342
    }
  });
};

export const getWalletHistory = (req, res) => {
  res.json({
    success: true,
    data: [
      { hash: '0x9a8f...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', amount: '145 ETH', time: '12 mins ago', risk: 98 },
      { hash: '0x4b2c...88a1', from: '0x71C7...976F', to: '0x8849...833D', amount: '89 ETH', time: '34 mins ago', risk: 94 }
    ]
  });
};

export const getWalletRisk = (req, res) => {
  res.json({
    success: true,
    data: {
      score: 98,
      level: 'CRITICAL',
      factors: [
        { factor: 'Mixer Inflow Ratio', impact: '+42 pts' },
        { factor: 'Rapid Hop Velocity < 120s', impact: '+28 pts' },
        { factor: 'OFAC Sanctions List Match', impact: '+22 pts' }
      ]
    }
  });
};

export const getConnectedWallets = (req, res) => {
  res.json({
    success: true,
    data: [
      { address: '0x12D6...B8Fc', relation: 'Mixer Origin (Direct Inflow)', amount: '380 ETH' },
      { address: '0x8849...833D', relation: 'Peel Hop Relay #1 (Outflow)', amount: '120 ETH' }
    ]
  });
};
