export const getDashboardStats = (req, res) => {
  res.json({
    success: true,
    data: {
      stats: {
        totalWalletsAnalysed: "1,428,950",
        walletsFlagged: "14,820",
        highRiskWallets: "3,210",
        transactionsAnalysed: "8,940,120",
        casesFiled: "482",
        moneyLaundered: "$1.42B",
        recoveredAssets: "$380.5M",
        avgRiskScore: 68.4
      },
      riskDistribution: [
        { name: 'Low Risk', value: 58, color: '#22C55E' },
        { name: 'Medium Risk', value: 24, color: '#F59E0B' },
        { name: 'High Risk', value: 12, color: '#EF4444' },
        { name: 'Critical Risk', value: 6, color: '#8B5CF6' }
      ]
    }
  });
};

export const getAIBriefing = (req, res) => {
  res.json({
    success: true,
    data: {
      confidence: "96%",
      threatPattern: "High probability money laundering chain detected across Ethereum & Bitcoin networks passing through Tornado Cash to exchange endpoints.",
      recommendation: "Issue immediate target freeze affidavit on wallet 0x71C7...976F and request exchange KYC logs.",
      model: "GraphSAGE Neural Network v4.2"
    }
  });
};
