import { successResponse } from '../utils/apiResponse.js';

export const getOverview = (req, res) => {
  return successResponse(res, {
    casesAssigned: 14,
    casesClosed: 11,
    activeInvestigations: 3,
    successRate: '92.8%',
    resolutionTimeAvg: '4.2 Days',
    evidenceCollected: 48,
    reportsGenerated: 19,
    totalWalletsAnalysed: '1,420'
  }, 'Analytics overview retrieved');
};

export const getLeaderboard = (req, res) => {
  return successResponse(res, [
    { rank: 1, investigator: 'Agent Sarah Connor', agency: 'FIU', casesSolved: 42, performanceScore: 99.4 },
    { rank: 2, investigator: 'Senior Investigator M. Ross', agency: 'EU-FIU', casesSolved: 38, performanceScore: 96.8 },
    { rank: 3, investigator: 'Agent John Miller', agency: 'FBI Cyber', casesSolved: 31, performanceScore: 94.2 }
  ], 'Forensic leaderboard retrieved');
};

export const getPerformance = (req, res) => {
  return successResponse(res, {
    monthlyResolved: [4, 6, 8, 11, 14, 19],
    categoryBreakdown: [
      { name: 'Money Laundering', percent: 45 },
      { name: 'Ransomware', percent: 25 },
      { name: 'Darknet Sales', percent: 18 },
      { name: 'Sanction Evasion', percent: 12 }
    ]
  }, 'Performance analytics retrieved');
};

export default {
  getOverview,
  getLeaderboard,
  getPerformance
};
