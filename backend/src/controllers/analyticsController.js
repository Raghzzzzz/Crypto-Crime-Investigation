export const getOverview = (req, res) => {
  res.json({
    success: true,
    data: {
      casesAssigned: 14,
      casesClosed: 11,
      activeInvestigations: 3,
      successRate: '92.8%',
      resolutionTimeAvg: '4.2 Days',
      evidenceCollected: 48,
      reportsGenerated: 19,
      totalWalletsAnalysed: '1,420'
    }
  });
};

export const getLeaderboard = (req, res) => {
  res.json({
    success: true,
    data: [
      { rank: 1, investigator: 'Agent Sarah Connor', agency: 'FIU', casesSolved: 42, performanceScore: 99.4 },
      { rank: 2, investigator: 'Det. Marcus Vance', agency: 'Cyber-Dep', casesSolved: 38, performanceScore: 96.8 },
      { rank: 3, investigator: 'Agent David Ross', agency: 'INTERPOL', casesSolved: 31, performanceScore: 94.2 }
    ]
  });
};

export const getPerformance = (req, res) => {
  res.json({
    success: true,
    data: {
      monthlyResolved: [4, 6, 8, 11, 14, 19],
      categoryBreakdown: [
        { name: 'Money Laundering', percent: 45 },
        { name: 'Ransomware', percent: 25 },
        { name: 'Darknet Sales', percent: 18 },
        { name: 'Sanction Evasion', percent: 12 }
      ]
    }
  });
};
