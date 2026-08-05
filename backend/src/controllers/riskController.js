export const getRiskScore = (req, res) => {
  const { wallet } = req.params;
  res.json({
    success: true,
    data: {
      wallet: wallet || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      riskScore: 98,
      threatLevel: 'CRITICAL',
      confidence: '97.8%',
      aiExplanation: 'This address exhibits automated high-velocity peel chain behavior. 85% of incoming funds originated from Tornado Cash pool 0x12D6... and were immediately divided into 10 smaller tranches transmitted across 4 sub-layer addresses within 120 seconds.',
      recommendation: 'Issue immediate target freeze affidavit on wallet 0x71C7...976F and request exchange KYC logs.'
    }
  });
};

export const getRiskFactors = (req, res) => {
  res.json({
    success: true,
    data: [
      { name: 'Mixer Exposure', weight: '+42%', impact: 'CRITICAL' },
      { name: 'Rapid Hop Velocity < 120s', weight: '+28%', impact: 'HIGH' },
      { name: 'OFAC Sanctions Proximity', weight: '+22%', impact: 'CRITICAL' },
      { name: 'Darknet Interaction', weight: '+14%', impact: 'MEDIUM' },
      { name: 'Exchange Cashout Attempt', weight: '+8%', impact: 'LOW' }
    ]
  });
};

export const getFeatureImportance = (req, res) => {
  res.json({
    success: true,
    data: [
      { feature: 'Mixer Interaction Depth', importance: 92 },
      { feature: 'Rapid Hop Velocity', importance: 84 },
      { feature: 'OFAC Sanctions List Match', importance: 96 },
      { feature: 'Peel Chain Structure', importance: 78 },
      { feature: 'Zero-Knowledge Proof Log', importance: 71 },
      { feature: 'Non-Standard Gas Cap', importance: 56 }
    ]
  });
};
