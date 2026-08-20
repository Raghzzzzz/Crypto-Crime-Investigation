import neo4jService from '../services/neo4jService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// Comprehensive Mock Forensics Scenarios Dataset
const SCENARIOS = {
  lazarus: {
    name: 'Lazarus Group Multi-Hop Mixer & CEX Peeling',
    description: 'State-sponsored APT38 peel-chain routing stolen funds through Tornado Cash and CEX off-ramps.',
    nodes: [
      {
        id: '1',
        type: 'customWallet',
        data: {
          label: 'Lazarus Exploit Origin',
          address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
          riskScore: 98,
          riskCategory: 'CRITICAL',
          type: 'Darknet',
          chain: 'ETH',
          amount: '1,450.0 ETH ($4.8M)',
          tags: ['OFAC Sanctioned', 'Heist Origin', 'High Velocity']
        },
        position: { x: 50, y: 150 }
      },
      {
        id: '2',
        type: 'customWallet',
        data: {
          label: 'Layering Splitter Mule #1',
          address: '0x3344556677889900112233445566778899001122',
          riskScore: 88,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'ETH',
          amount: '850.0 ETH ($2.8M)',
          tags: ['Peel Node', 'Fast Hop']
        },
        position: { x: 300, y: 50 }
      },
      {
        id: '3',
        type: 'customWallet',
        data: {
          label: 'Layering Splitter Mule #2',
          address: '0x8899AABBCCDDEEFF00112233445566778899AABB',
          riskScore: 84,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'ETH',
          amount: '600.0 ETH ($2.0M)',
          tags: ['Peel Node', 'Mule Cluster']
        },
        position: { x: 300, y: 260 }
      },
      {
        id: '4',
        type: 'customWallet',
        data: {
          label: 'Tornado Cash 100 ETH Vault',
          address: '0x47c031236e19d024b42f8ed678034d6731999999',
          riskScore: 99,
          riskCategory: 'CRITICAL',
          type: 'Mixer',
          chain: 'ETH',
          amount: '28,450 ETH ($94.5M)',
          tags: ['OFAC Sanctioned', 'Mixer Smart Contract', 'Zero-Knowledge']
        },
        position: { x: 600, y: 50 }
      },
      {
        id: '5',
        type: 'customWallet',
        data: {
          label: 'Tornado Cash 10 ETH Vault',
          address: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc',
          riskScore: 99,
          riskCategory: 'CRITICAL',
          type: 'Mixer',
          chain: 'ETH',
          amount: '14,200 ETH ($47.1M)',
          tags: ['OFAC Mixer', 'Relayer Pool']
        },
        position: { x: 600, y: 260 }
      },
      {
        id: '6',
        type: 'customWallet',
        data: {
          label: 'Unlinked Relayer / Nullifier',
          address: '0x9988776655443322110011223344556677889900',
          riskScore: 76,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'ETH',
          amount: '450.0 ETH ($1.5M)',
          tags: ['Washed Relayer', 'Anonymized Exit']
        },
        position: { x: 880, y: 80 }
      },
      {
        id: '7',
        type: 'customWallet',
        data: {
          label: 'Uniswap V3 Liquidity Pool',
          address: '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640',
          riskScore: 42,
          riskCategory: 'MEDIUM',
          type: 'Exchange',
          chain: 'ETH',
          amount: '2.4M USDT / ETH',
          tags: ['DeFi Swap', 'USDT Conversion']
        },
        position: { x: 880, y: 260 }
      },
      {
        id: '8',
        type: 'customWallet',
        data: {
          label: 'Binance Hot Wallet #14',
          address: '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE',
          riskScore: 22,
          riskCategory: 'LOW',
          type: 'Exchange',
          chain: 'ETH',
          amount: '184,200 ETH',
          tags: ['KYC Exchange', 'CEX Off-Ramp']
        },
        position: { x: 1150, y: 80 }
      },
      {
        id: '9',
        type: 'customWallet',
        data: {
          label: 'OKX Verified Deposit Gateway',
          address: '0x6cC5F688a30D379E122C92621F542d0369979545',
          riskScore: 18,
          riskCategory: 'LOW',
          type: 'Safe',
          chain: 'ETH',
          amount: '95,400 ETH',
          tags: ['Verified CEX', 'Fiat Conversion']
        },
        position: { x: 1150, y: 260 }
      }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2', label: '850.0 ETH ($2.8M)', data: { amount: '850.0 ETH', time: '14 mins ago', risk: 'CRITICAL', method: 'peel_transfer' }, animated: true },
      { id: 'e1-3', source: '1', target: '3', label: '600.0 ETH ($2.0M)', data: { amount: '600.0 ETH', time: '16 mins ago', risk: 'CRITICAL', method: 'peel_transfer' }, animated: true },
      { id: 'e2-4', source: '2', target: '4', label: '500.0 ETH ($1.6M)', data: { amount: '500.0 ETH', time: '8 mins ago', risk: 'CRITICAL', method: 'tornado_deposit' }, animated: true },
      { id: 'e3-5', source: '3', target: '5', label: '400.0 ETH ($1.3M)', data: { amount: '400.0 ETH', time: '10 mins ago', risk: 'CRITICAL', method: 'tornado_deposit' }, animated: true },
      { id: 'e4-6', source: '4', target: '6', label: '450.0 ETH (Washed)', data: { amount: '450.0 ETH', time: '4 mins ago', risk: 'HIGH', method: 'zk_nullifier_withdrawal' }, animated: true },
      { id: 'e5-7', source: '5', target: '7', label: '350.0 ETH ($1.1M)', data: { amount: '350.0 ETH', time: '5 mins ago', risk: 'HIGH', method: 'dex_swap_usdt' }, animated: true },
      { id: 'e6-8', source: '6', target: '8', label: '420.0 ETH ($1.4M)', data: { amount: '420.0 ETH', time: '1 min ago', risk: 'MEDIUM', method: 'cex_deposit_layering' }, animated: true },
      { id: 'e7-9', source: '7', target: '9', label: '1,150,000 USDT', data: { amount: '1.15M USDT', time: '2 mins ago', risk: 'LOW', method: 'cex_fiat_exit' }, animated: true }
    ]
  },

  ransomware: {
    name: 'LockBit 3.0 Ransomware Cross-Chain Hop',
    description: 'Corporate ransomware payout laundered through Bitcoin bridge, Avalanche subnet, and DEX mixers.',
    nodes: [
      {
        id: 'r1',
        type: 'customWallet',
        data: {
          label: 'Victim Ransom Payout Address',
          address: 'bc1q9d84f0923kd0923jd9023jd9023jd9023jd90',
          riskScore: 95,
          riskCategory: 'CRITICAL',
          type: 'Darknet',
          chain: 'BTC',
          amount: '120.5 BTC ($7.8M)',
          tags: ['LockBit Extortion', 'Victim Vault']
        },
        position: { x: 50, y: 150 }
      },
      {
        id: 'r2',
        type: 'customWallet',
        data: {
          label: 'Wasabi CoinJoin Mixer Pool',
          address: 'bc1qmixerwasabi98234872938472938472938472',
          riskScore: 98,
          riskCategory: 'CRITICAL',
          type: 'Mixer',
          chain: 'BTC',
          amount: '450.0 BTC ($29.2M)',
          tags: ['ZeroLink Protocol', 'CoinJoin Pool']
        },
        position: { x: 300, y: 70 }
      },
      {
        id: 'r3',
        type: 'customWallet',
        data: {
          label: 'Intermediate BTC Peel Chain',
          address: 'bc1qpeelchain892374892374892374892374892',
          riskScore: 86,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'BTC',
          amount: '45.2 BTC ($2.9M)',
          tags: ['Peel Mule']
        },
        position: { x: 300, y: 260 }
      },
      {
        id: 'r4',
        type: 'customWallet',
        data: {
          label: 'ThorChain Cross-Chain Bridge',
          address: 'thor189237489237489237489237489237489237',
          riskScore: 78,
          riskCategory: 'HIGH',
          type: 'Exchange',
          chain: 'RUNE',
          amount: 'Cross-Chain Liquidity',
          tags: ['BTC->ETH Bridge', 'No-KYC Bridge']
        },
        position: { x: 600, y: 150 }
      },
      {
        id: 'r5',
        type: 'customWallet',
        data: {
          label: 'Avalanche C-Chain Bridge Node',
          address: '0xAvaxBridgeNode892374892374892374892374',
          riskScore: 65,
          riskCategory: 'MEDIUM',
          type: 'High Risk',
          chain: 'AVAX',
          amount: '48,000 AVAX',
          tags: ['Cross-Chain Hop', 'DeFi Liquidity']
        },
        position: { x: 880, y: 80 }
      },
      {
        id: 'r6',
        type: 'customWallet',
        data: {
          label: 'TraderJoe DEX Liquidity Pool',
          address: '0xTraderJoePool8923748923748923748923748',
          riskScore: 35,
          riskCategory: 'LOW',
          type: 'Exchange',
          chain: 'AVAX',
          amount: 'USDC / AVAX',
          tags: ['DEX Swap', 'Stablecoin Lock']
        },
        position: { x: 880, y: 260 }
      },
      {
        id: 'r7',
        type: 'customWallet',
        data: {
          label: 'Kraken Institutional Custody',
          address: '0xKrakenInstitutionalDeposit89237489237',
          riskScore: 12,
          riskCategory: 'LOW',
          type: 'Safe',
          chain: 'ETH',
          amount: 'Clean Collateral',
          tags: ['Regulated Custody', 'Law Enforcement Flagged']
        },
        position: { x: 1150, y: 150 }
      }
    ],
    edges: [
      { id: 're1-2', source: 'r1', target: 'r2', label: '80.0 BTC ($5.2M)', data: { amount: '80.0 BTC', time: '1 hour ago', risk: 'CRITICAL', method: 'coinjoin_mix' }, animated: true },
      { id: 're1-3', source: 'r1', target: 'r3', label: '40.5 BTC ($2.6M)', data: { amount: '40.5 BTC', time: '1 hour ago', risk: 'HIGH', method: 'peel_hop' }, animated: true },
      { id: 're2-4', source: 'r2', target: 'r4', label: '78.5 BTC -> RUNE', data: { amount: '78.5 BTC', time: '35 mins ago', risk: 'HIGH', method: 'cross_chain_bridge' }, animated: true },
      { id: 're3-4', source: 'r3', target: 'r4', label: '39.0 BTC -> RUNE', data: { amount: '39.0 BTC', time: '40 mins ago', risk: 'HIGH', method: 'cross_chain_bridge' }, animated: true },
      { id: 're4-5', source: 'r4', target: 'r5', label: '48,000 AVAX', data: { amount: '48,000 AVAX', time: '20 mins ago', risk: 'MEDIUM', method: 'subnet_bridge' }, animated: true },
      { id: 're5-6', source: 'r5', target: 'r6', label: '1.85M USDC', data: { amount: '1.85M USDC', time: '12 mins ago', risk: 'MEDIUM', method: 'dex_stable_swap' }, animated: true },
      { id: 're6-7', source: 'r6', target: 'r7', label: '1.84M USDC', data: { amount: '1.84M USDC', time: '3 mins ago', risk: 'LOW', method: 'cex_fiat_withdrawal' }, animated: true }
    ]
  },

  darknet: {
    name: 'Darknet Market Hydra Vendor Laundering Ring',
    description: 'High-volume narcotics vendor escrow payouts converted via P2P OTC brokers and nested wallets.',
    nodes: [
      {
        id: 'd1',
        type: 'customWallet',
        data: {
          label: 'Hydra Market Multi-Sig Escrow',
          address: '0xHydraMarketEscrowMultiSig8899AABBCCDDE',
          riskScore: 97,
          riskCategory: 'CRITICAL',
          type: 'Darknet',
          chain: 'ETH',
          amount: '3,200 ETH ($10.6M)',
          tags: ['Darknet Vendor', 'OFAC Sanctioned']
        },
        position: { x: 50, y: 150 }
      },
      {
        id: 'd2',
        type: 'customWallet',
        data: {
          label: 'Vendor Payout Collector #1',
          address: '0xVendorPayoutWalletAlpha892374892374892',
          riskScore: 89,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'ETH',
          amount: '1,250 ETH ($4.1M)',
          tags: ['Vendor Syndicate']
        },
        position: { x: 320, y: 50 }
      },
      {
        id: 'd3',
        type: 'customWallet',
        data: {
          label: 'Vendor Payout Collector #2',
          address: '0xVendorPayoutWalletBeta8923748923748923',
          riskScore: 85,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'ETH',
          amount: '980 ETH ($3.2M)',
          tags: ['Vendor Syndicate']
        },
        position: { x: 320, y: 260 }
      },
      {
        id: 'd4',
        type: 'customWallet',
        data: {
          label: 'Railgun Privacy Shield Pool',
          address: '0xRailgunPrivacyShieldContract8923748923',
          riskScore: 92,
          riskCategory: 'CRITICAL',
          type: 'Mixer',
          chain: 'ETH',
          amount: '8,400 ETH',
          tags: ['Zero-Knowledge Privacy', 'Shielded Token Pool']
        },
        position: { x: 620, y: 150 }
      },
      {
        id: 'd5',
        type: 'customWallet',
        data: {
          label: 'P2P Telegram OTC Broker #1',
          address: '0xTelegramOTCFiatBroker89237489237489237',
          riskScore: 79,
          riskCategory: 'HIGH',
          type: 'High Risk',
          chain: 'ETH',
          amount: '850 ETH ($2.8M)',
          tags: ['Unregulated OTC', 'Cash Out Relay']
        },
        position: { x: 900, y: 60 }
      },
      {
        id: 'd6',
        type: 'customWallet',
        data: {
          label: 'Bitfinex OTC Settlement Pool',
          address: '0xBitfinexSettlementColdStorage892374892',
          riskScore: 28,
          riskCategory: 'LOW',
          type: 'Exchange',
          chain: 'ETH',
          amount: '14,500 ETH',
          tags: ['Institutional Desk', 'Fiat Settlement']
        },
        position: { x: 1180, y: 150 }
      }
    ],
    edges: [
      { id: 'de1-2', source: 'd1', target: 'd2', label: '1,250 ETH ($4.1M)', data: { amount: '1,250 ETH', time: '3 hours ago', risk: 'CRITICAL', method: 'escrow_release' }, animated: true },
      { id: 'de1-3', source: 'd1', target: 'd3', label: '980 ETH ($3.2M)', data: { amount: '980 ETH', time: '3 hours ago', risk: 'CRITICAL', method: 'escrow_release' }, animated: true },
      { id: 'de2-4', source: 'd2', target: 'd4', label: '1,200 ETH', data: { amount: '1,200 ETH', time: '2 hours ago', risk: 'CRITICAL', method: 'shield_deposit' }, animated: true },
      { id: 'de3-4', source: 'd3', target: 'd4', label: '950 ETH', data: { amount: '950 ETH', time: '2 hours ago', risk: 'CRITICAL', method: 'shield_deposit' }, animated: true },
      { id: 'de4-5', source: 'd4', target: 'd5', label: '2,100 ETH (Unshielded)', data: { amount: '2,100 ETH', time: '45 mins ago', risk: 'HIGH', method: 'zk_unshield_transfer' }, animated: true },
      { id: 'de5-6', source: 'd5', target: 'd6', label: '2,050 ETH ($6.8M)', data: { amount: '2,050 ETH', time: '10 mins ago', risk: 'LOW', method: 'otc_fiat_liquidation' }, animated: true }
    ]
  },

  defi: {
    name: 'DeFi Flash Loan Exploit & Sandwich Extraction',
    description: 'Smart contract reentrancy exploit with multi-pool price oracle manipulation and rapid wash.',
    nodes: [
      {
        id: 'f1',
        type: 'customWallet',
        data: {
          label: 'Attacker Exploit Smart Contract',
          address: '0xAttackerExploitBytecodeDeployer8923748',
          riskScore: 99,
          riskCategory: 'CRITICAL',
          type: 'Darknet',
          chain: 'ETH',
          amount: '18,500,000 DAI',
          tags: ['Smart Contract Exploit', 'Reentrancy Drain']
        },
        position: { x: 50, y: 150 }
      },
      {
        id: 'f2',
        type: 'customWallet',
        data: {
          label: 'Euler Finance Lending Vault',
          address: '0xEulerFinanceExploitedVault892374892374',
          riskScore: 95,
          riskCategory: 'CRITICAL',
          type: 'Exchange',
          chain: 'ETH',
          amount: 'Drained Liquidity',
          tags: ['Compromised Protocol', 'Oracle Manipulated']
        },
        position: { x: 320, y: 50 }
      },
      {
        id: 'f3',
        type: 'customWallet',
        data: {
          label: 'Curve 3Pool Flash Loan Pool',
          address: '0xbEbc44782C7dB0a1A60Cb6fe97d0b483032FF1C7',
          riskScore: 35,
          riskCategory: 'LOW',
          type: 'Safe',
          chain: 'ETH',
          amount: '250M Stablecoins',
          tags: ['Flash Loan Originator', 'DeFi Pool']
        },
        position: { x: 320, y: 260 }
      },
      {
        id: 'f4',
        type: 'customWallet',
        data: {
          label: 'Attacker Profit Splitter Node',
          address: '0xAttackerProfitConsolidationVault892374',
          riskScore: 98,
          riskCategory: 'CRITICAL',
          type: 'High Risk',
          chain: 'ETH',
          amount: '5,850 ETH ($19.3M)',
          tags: ['Heist Collector', 'Blacklisted']
        },
        position: { x: 650, y: 150 }
      },
      {
        id: 'f5',
        type: 'customWallet',
        data: {
          label: '1inch Aggregator Swap Router',
          address: '0x1111111254fb6c44bac0bed2854e76f90643097d',
          riskScore: 30,
          riskCategory: 'LOW',
          type: 'Exchange',
          chain: 'ETH',
          amount: 'High Volume Swap',
          tags: ['DEX Aggregator', 'Slippage Wash']
        },
        position: { x: 920, y: 70 }
      },
      {
        id: 'f6',
        type: 'customWallet',
        data: {
          label: 'Tornado Cash 100 ETH Mixer',
          address: '0x47c031236e19d024b42f8ed678034d6731999999',
          riskScore: 100,
          riskCategory: 'CRITICAL',
          type: 'Mixer',
          chain: 'ETH',
          amount: '12,000 ETH',
          tags: ['OFAC Mixer', 'Final Stash']
        },
        position: { x: 920, y: 250 }
      },
      {
        id: 'f7',
        type: 'customWallet',
        data: {
          label: 'KuCoin Anonymous Deposit Tag',
          address: '0xKuCoinAnonymousOffRamp8923748923748923',
          riskScore: 45,
          riskCategory: 'MEDIUM',
          type: 'Exchange',
          chain: 'ETH',
          amount: '750 ETH',
          tags: ['High-Frequency Deposit', 'Alert Triggered']
        },
        position: { x: 1200, y: 150 }
      }
    ],
    edges: [
      { id: 'fe3-1', source: 'f3', target: 'f1', label: '100M DAI (Flash Loan)', data: { amount: '100M DAI', time: '12 secs', risk: 'LOW', method: 'flash_loan_borrow' }, animated: true },
      { id: 'fe1-2', source: 'f1', target: 'f2', label: 'Drain Attack', data: { amount: 'Reentrancy Exploited', time: '4 secs', risk: 'CRITICAL', method: 'oracle_manipulation' }, animated: true },
      { id: 'fe2-4', source: 'f2', target: 'f4', label: '18.5M DAI Extracted', data: { amount: '18.5M DAI', time: '2 secs', risk: 'CRITICAL', method: 'profit_extraction' }, animated: true },
      { id: 'fe4-3', source: 'f4', target: 'f3', label: '100.09M DAI (Repay)', data: { amount: '100.09M DAI', time: '1 sec', risk: 'LOW', method: 'flash_loan_repay' }, animated: true },
      { id: 'fe4-5', source: 'f4', target: 'f5', label: '3,000 ETH Swapped', data: { amount: '3,000 ETH', time: '5 mins ago', risk: 'HIGH', method: 'dex_arbitrage_swap' }, animated: true },
      { id: 'fe4-6', source: 'f4', target: 'f6', label: '2,500 ETH Deposited', data: { amount: '2,500 ETH', time: '6 mins ago', risk: 'CRITICAL', method: 'mixer_wash' }, animated: true },
      { id: 'fe5-7', source: 'f5', target: 'f7', label: '750 ETH Deposited', data: { amount: '750 ETH', time: '2 mins ago', risk: 'MEDIUM', method: 'cex_rapid_exit' }, animated: true }
    ]
  }
};

export const getGraphData = async (req, res) => {
  try {
    const scenarioKey = (req.query.scenario || 'lazarus').toLowerCase();
    const scenarioData = SCENARIOS[scenarioKey] || SCENARIOS.lazarus;

    return successResponse(res, {
      scenario: scenarioKey,
      scenarioName: scenarioData.name,
      scenarioDescription: scenarioData.description,
      availableScenarios: Object.keys(SCENARIOS).map(k => ({
        id: k,
        name: SCENARIOS[k].name,
        description: SCENARIOS[k].description,
        nodeCount: SCENARIOS[k].nodes.length,
        edgeCount: SCENARIOS[k].edges.length
      })),
      nodes: scenarioData.nodes,
      edges: scenarioData.edges,
      nodesCount: scenarioData.nodes.length,
      edgesCount: scenarioData.edges.length
    }, 'Multi-chain topology graph retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_GRAPH');
  }
};

export const findShortestPath = async (req, res) => {
  try {
    const source = req.query.source || req.body.source || req.body.sourceWallet || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
    const target = req.query.target || req.body.target || req.body.targetWallet || '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE';
    
    const pathResult = await neo4jService.findShortestPath(source, target);
    return successResponse(res, pathResult, 'Dijkstra shortest path computed');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_SHORTEST_PATH');
  }
};

export const getSuspiciousClusters = async (req, res) => {
  try {
    const address = req.params.address || req.params.wallet || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
    const clusters = await neo4jService.getSuspiciousClusters(address);
    return successResponse(res, clusters, 'Suspicious clusters retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_CLUSTERS');
  }
};

export default {
  getGraphData,
  findShortestPath,
  getSuspiciousClusters
};
