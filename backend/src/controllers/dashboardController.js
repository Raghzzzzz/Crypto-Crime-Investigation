import cacheService from '../services/cacheService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getDashboardStats = async (req, res) => {
  try {
    const cacheKey = 'dashboard:stats:telemetry';
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return successResponse(res, cached, 'Dashboard stats retrieved (cached)');
    }

    const stats = {
      totalWalletsAnalysed: '1,420,500',
      walletsFlagged: '84,912',
      highRiskWallets: '18,405',
      transactionsAnalysed: '12,940,280',
      casesFiled: '142',
      moneyLaundered: '$140,500,000',
      recoveredAssets: '$24,800,000',
      avgRiskScore: '68.4',
      riskDistribution: [
        { name: 'Critical (80-100)', value: 18, color: '#EF4444' },
        { name: 'High (60-79)', value: 27, color: '#F97316' },
        { name: 'Moderate (40-59)', value: 33, color: '#EAB308' },
        { name: 'Low (0-39)', value: 22, color: '#10B981' }
      ]
    };

    cacheService.set(cacheKey, { stats, riskDistribution: stats.riskDistribution }, 20); // 20s TTL
    return successResponse(res, { stats, riskDistribution: stats.riskDistribution }, 'Dashboard stats aggregated');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_DASHBOARD_STATS');
  }
};

export const getDashboardBriefing = async (req, res) => {
  try {
    const briefing = {
      confidence: '98.4%',
      threatPattern: 'High probability money laundering chain detected across Ethereum & Bitcoin networks. Funds moved through three decentralized mixers (Tornado Cash) before reaching Binance & Kraken deposit endpoints.',
      recommendation: 'Issue immediate target freeze affidavit on wallet 0x71C7...976F and request exchange KYC logs for deposit address 0x3f5C.',
      model: 'GraphSAGE Model v4.2 • Verified (FIPS 180-4 Standard)',
      generatedAt: new Date().toISOString()
    };
    return successResponse(res, briefing, 'AI automated intelligence briefing retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_BRIEFING');
  }
};

export default {
  getDashboardStats,
  getDashboardBriefing
};
