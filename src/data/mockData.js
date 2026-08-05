// Central Mock Database for SentinelTrace Crypto Crime Platform

export const topStats = {
  totalWalletsAnalysed: "1,428,950",
  walletsFlagged: "14,820",
  highRiskWallets: "3,210",
  transactionsAnalysed: "8,940,120",
  casesFiled: "482",
  moneyLaundered: "$1.42B",
  recoveredAssets: "$380.5M",
  avgRiskScore: 68.4,
};

export const liveNetworkStats = {
  btcPrice: "$64,250.00",
  btcPriceChange: "+2.4%",
  ethPrice: "$3,480.50",
  ethPriceChange: "+1.8%",
  gasFee: "14.2 Gwei",
  networkTps: "2,450 TPS",
  pendingTx: "142,890",
  marketCap: "$2.48T",
  avgBlockTime: "12.04 sec",
  activeWallets: "4,120,490"
};

export const graphNodesData = [
  {
    id: 'wallet-1',
    type: 'customWallet',
    data: { 
      label: 'Tornado Cash Pool', 
      address: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', 
      type: 'Mixer', 
      riskScore: 98, 
      riskCategory: 'High Risk',
      amount: '450.5 ETH',
      chain: 'Ethereum'
    },
    position: { x: 450, y: 120 },
  },
  {
    id: 'wallet-2',
    type: 'customWallet',
    data: { 
      label: 'Hydra Market Cold Storage', 
      address: '1Lbc9g52v78m2E543n8u190Vn7B1z3q1', 
      type: 'Darknet', 
      riskScore: 94, 
      riskCategory: 'High Risk',
      amount: '120.0 BTC',
      chain: 'Bitcoin'
    },
    position: { x: 180, y: 260 },
  },
  {
    id: 'wallet-3',
    type: 'customWallet',
    data: { 
      label: 'Lazarus Hop Wallet #4', 
      address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', 
      type: 'High Risk', 
      riskScore: 96, 
      riskCategory: 'High Risk',
      amount: '89.2 ETH',
      chain: 'Ethereum'
    },
    position: { x: 720, y: 240 },
  },
  {
    id: 'wallet-4',
    type: 'customWallet',
    data: { 
      label: 'Binance Deposit Wallet', 
      address: '0x3f5CE5FBFE3E9af3971dD833D26bA9b5C936f0bE', 
      type: 'Exchange', 
      riskScore: 12, 
      riskCategory: 'Safe',
      amount: '1,240.0 ETH',
      chain: 'Ethereum'
    },
    position: { x: 950, y: 380 },
  },
  {
    id: 'wallet-5',
    type: 'customWallet',
    data: { 
      label: 'Peel Chain Relay #1', 
      address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 
      type: 'Medium Risk', 
      riskScore: 64, 
      riskCategory: 'Medium Risk',
      amount: '14.8 BTC',
      chain: 'Bitcoin'
    },
    position: { x: 380, y: 440 },
  },
  {
    id: 'wallet-6',
    type: 'customWallet',
    data: { 
      label: 'Kraken Institutional Custody', 
      address: '0x28C6c3ff29D51057eD629218688849b21846b0d9', 
      type: 'Exchange', 
      riskScore: 8, 
      riskCategory: 'Safe',
      amount: '4,500.0 ETH',
      chain: 'Ethereum'
    },
    position: { x: 120, y: 480 },
  },
  {
    id: 'wallet-7',
    type: 'customWallet',
    data: { 
      label: 'Unidentified Shell Wallet', 
      address: '0x8849B21846B0D93f5CE5FBFE3E9af3971dD833D', 
      type: 'Unknown', 
      riskScore: 48, 
      riskCategory: 'Medium Risk',
      amount: '32.1 ETH',
      chain: 'Ethereum'
    },
    position: { x: 650, y: 460 },
  },
];

export const graphEdgesData = [
  { id: 'e1-3', source: 'wallet-1', target: 'wallet-3', animated: true, label: '145 ETH', style: { stroke: '#EF4444', strokeWidth: 2 } },
  { id: 'e2-1', source: 'wallet-2', target: 'wallet-1', animated: true, label: '45 BTC', style: { stroke: '#8B5CF6', strokeWidth: 2 } },
  { id: 'e3-7', source: 'wallet-3', target: 'wallet-7', animated: true, label: '89 ETH', style: { stroke: '#F59E0B', strokeWidth: 2 } },
  { id: 'e7-4', source: 'wallet-7', target: 'wallet-4', animated: true, label: '32 ETH', style: { stroke: '#2563EB', strokeWidth: 2 } },
  { id: 'e2-5', source: 'wallet-2', target: 'wallet-5', animated: true, label: '14.8 BTC', style: { stroke: '#F59E0B', strokeWidth: 2 } },
  { id: 'e5-6', source: 'wallet-5', target: 'wallet-6', animated: true, label: '14.8 BTC', style: { stroke: '#22C55E', strokeWidth: 2 } },
];

export const riskDistribution = [
  { name: 'Low Risk', value: 58, color: '#22C55E' },
  { name: 'Medium Risk', value: 24, color: '#F59E0B' },
  { name: 'High Risk', value: 12, color: '#EF4444' },
  { name: 'Critical Risk', value: 6, color: '#8B5CF6' },
];

export const topRiskWallets = [
  { address: '0x71C7...976F', score: 98, chain: 'ETH', category: 'Mixer Obfuscation', balance: '450 ETH', tag: 'Lazarus Group' },
  { address: '1Lbc9...z3q1', score: 96, chain: 'BTC', category: 'Darknet Market', balance: '120 BTC', tag: 'Hydra Syndicate' },
  { address: 'bc1qx...0wlh', score: 94, chain: 'BTC', category: 'Ransomware Payout', balance: '84 BTC', tag: 'LockBit 3.0' },
  { address: '0x12D6...B8Fc', score: 92, chain: 'ETH', category: 'Sanctioned Entity', balance: '910 ETH', tag: 'OFAC List' },
  { address: '0x8849...833D', score: 88, chain: 'SOL', category: 'Peel Chain Hop', balance: '14,200 SOL', tag: 'DeFi Exploit' },
];

export const riskTrendData = [
  { month: 'Jan', low: 4000, medium: 2400, high: 900, critical: 300 },
  { month: 'Feb', low: 4500, medium: 2800, high: 1100, critical: 420 },
  { month: 'Mar', low: 5100, medium: 3100, high: 1400, critical: 510 },
  { month: 'Apr', low: 4800, medium: 2900, high: 1300, critical: 490 },
  { month: 'May', low: 5900, medium: 3600, high: 1800, critical: 720 },
  { month: 'Jun', low: 6400, medium: 4100, high: 2200, critical: 890 },
  { month: 'Jul', low: 7200, medium: 4800, high: 2600, critical: 1050 },
];

export const transactionVolumeData = [
  { day: 'Mon', volume: 1420, flagged: 180 },
  { day: 'Tue', volume: 1890, flagged: 240 },
  { day: 'Wed', volume: 2400, flagged: 390 },
  { day: 'Thu', volume: 2100, flagged: 310 },
  { day: 'Fri', volume: 2850, flagged: 480 },
  { day: 'Sat', volume: 1650, flagged: 210 },
  { day: 'Sun', volume: 1980, flagged: 290 },
];

export const crimeCategoriesData = [
  { name: 'Money Laundering', value: 38, color: '#8B5CF6' },
  { name: 'Ransomware', value: 24, color: '#EF4444' },
  { name: 'Darknet', value: 16, color: '#F59E0B' },
  { name: 'Mixer Hop', value: 12, color: '#06B6D4' },
  { name: 'Scam/Phishing', value: 6, color: '#EC4899' },
  { name: 'Sanction Evasion', value: 4, color: '#EAB308' },
];

export const recentCases = [
  {
    id: 'CASE-2026-8821',
    wallet: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    crimeType: 'Money Laundering',
    status: 'ACTIVE',
    risk: 'CRITICAL',
    investigator: 'Agent Sarah Connor (FIU-04)',
    lastUpdated: '12 mins ago',
    amount: '$14.2M'
  },
  {
    id: 'CASE-2026-7940',
    wallet: '1Lbc9g52v78m2E543n8u190Vn7B1z3q1',
    crimeType: 'Darknet Vendor',
    status: 'IN REVIEW',
    risk: 'HIGH',
    investigator: 'Det. Marcus Vance (Cyber-Dep)',
    lastUpdated: '1 hour ago',
    amount: '$8.5M'
  },
  {
    id: 'CASE-2026-6302',
    wallet: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    crimeType: 'Ransomware (LockBit)',
    status: 'SEIZED',
    risk: 'HIGH',
    investigator: 'Agent David Ross (INTERPOL)',
    lastUpdated: '3 hours ago',
    amount: '$4.1M'
  },
  {
    id: 'CASE-2026-5119',
    wallet: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc',
    crimeType: 'Sanction Evasion',
    status: 'PENDING ACTION',
    risk: 'CRITICAL',
    investigator: 'Analyst Elena Rostova (EU-FIU)',
    lastUpdated: '5 hours ago',
    amount: '$29.0M'
  },
  {
    id: 'CASE-2026-4091',
    wallet: '0x8849B21846B0D93f5CE5FBFE3E9af3971dD833D',
    crimeType: 'DeFi Flash Loan Exploit',
    status: 'ACTIVE',
    risk: 'MEDIUM',
    investigator: 'Agent James Chen (CFTC)',
    lastUpdated: '1 day ago',
    amount: '$2.8M'
  },
];

export const auditLogsData = [
  {
    id: 'LOG-9921',
    timestamp: '2026-07-23 14:12:08',
    action: 'SHA-256 Verification Complete',
    details: 'Hash matches court exhibit metadata #EX-992-B',
    user: 'SYSTEM (Auto-Audit)',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    status: 'VERIFIED'
  },
  {
    id: 'LOG-9920',
    timestamp: '2026-07-23 13:45:22',
    action: 'Case Created',
    details: 'Opened CASE-2026-8821 target wallet 0x71C7...',
    user: 'Agent Sarah Connor',
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    status: 'LOGGED'
  },
  {
    id: 'LOG-9919',
    timestamp: '2026-07-23 12:10:04',
    action: 'Evidence Uploaded',
    details: 'Added PCAP packet trace & Tornado Cash zero-knowledge proof log',
    user: 'Det. Marcus Vance',
    sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
    status: 'ENCRYPTED'
  },
  {
    id: 'LOG-9918',
    timestamp: '2026-07-23 11:30:19',
    action: 'Wallet Flagged',
    details: 'GraphSAGE AI model automatically flagged score 98/100',
    user: 'SentinelTrace AI Core v4.2',
    sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
    status: 'ALERT'
  },
  {
    id: 'LOG-9917',
    timestamp: '2026-07-23 10:05:40',
    action: 'Risk Score Updated',
    details: 'Recalculated peel chain depth metric +3 hops',
    user: 'Risk Engine',
    sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    status: 'UPDATED'
  },
];

export const aiModelMetrics = {
  precision: '98.4%',
  recall: '97.1%',
  f1Score: '0.977',
  rocAuc: '0.992',
  confusionMatrix: {
    truePositive: 1420,
    falsePositive: 23,
    falseNegative: 41,
    trueNegative: 18450
  },
  featureImportance: [
    { feature: 'Mixer Interaction Depth', importance: 92 },
    { feature: 'Rapid Hop Velocity', importance: 84 },
    { feature: 'OFAC Sanctions List Match', importance: 96 },
    { feature: 'Peel Chain Structure', importance: 78 },
    { feature: 'Zero-Knowledge Proof Log', importance: 71 },
    { feature: 'Non-Standard Gas Cap', importance: 56 },
  ]
};

export const sampleWalletDetails = {
  address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  balance: '450.85 ETH ($1,577,975.00 USD)',
  blockchain: 'Ethereum Mainnet (ERC-20)',
  riskScore: 98,
  category: 'Mixer Obfuscation / Lazarus Group Hop',
  country: 'High Risk Jurisdiction (Unresolved Proxy)',
  knownTags: ['Tornado.Cash User', 'Peel Chain Lead', 'OFAC Alert', 'Darknet Recipient'],
  txCount: 342,
  firstSeen: '2025-11-14 08:22:00 UTC',
  lastSeen: '2026-07-23 14:02:11 UTC',
  aiExplanation: 'This wallet exhibits classic automated peel chain behaviour. 85% of incoming funds originated from Tornado Cash pool 0x12D6... and were immediately divided into 10 smaller tranches transmitted across 4 sub-layer addresses within 120 seconds.',
  connectedWallets: [
    { address: '0x12D6...B8Fc', relation: 'Mixer Origin (Direct Inflow)', amount: '380 ETH' },
    { address: '0x8849...833D', relation: 'Peel Hop Relay #1 (Outflow)', amount: '120 ETH' },
    { address: '0x3f5C...f0bE', relation: 'Centralized Exchange (Attempted Cashout)', amount: '45 ETH' },
  ],
  transactions: [
    { hash: '0x9a8f...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', amount: '145 ETH', fee: '0.0042 ETH', time: '12 mins ago', risk: 98 },
    { hash: '0x4b2c...88a1', from: '0x71C7...976F', to: '0x8849...833D', amount: '89 ETH', fee: '0.0038 ETH', time: '34 mins ago', risk: 94 },
    { hash: '0x7e11...90f4', from: '0x71C7...976F', to: '0x3f5C...f0bE', amount: '32 ETH', fee: '0.0021 ETH', time: '2 hours ago', risk: 88 },
  ]
};

export const sampleTransactionDetails = {
  hash: '0x9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2',
  from: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc (Tornado Pool)',
  to: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F (Lazarus Hop)',
  amount: '145.00 ETH ($507,500.00 USD)',
  gasFee: '0.004218 ETH ($14.76 USD)',
  timestamp: '2026-07-23 14:02:11 UTC (Block #21,940,112)',
  riskScore: 98,
  blockchain: 'Ethereum',
  graphPath: ['Mixer 0x12D6', '-> Hop Target 0x71C7', '-> Relay 0x8849', '-> Exchange Deposit 0x3f5C'],
  aiAnalysis: 'High-velocity transaction using maximum priority gas tip. The input parameters correlate with zero-knowledge proof deposit keys flagged in INTERPOL Cyber Notice #2026-90A.'
};

// ==========================================
// NEW ENTERPRISE EXTENSION MOCK DATA
// ==========================================

export const blockchainExplorerData = {
  latestBlocks: [
    { number: 21940114, hash: '0x7a8c...9012', miner: 'Ethermine Pool', txCount: 184, gasUsed: '14.8M', time: '8 secs ago', chain: 'ETH' },
    { number: 21940113, hash: '0x3f12...44a1', miner: 'f2pool', txCount: 210, gasUsed: '14.2M', time: '20 secs ago', chain: 'ETH' },
    { number: 894012, hash: '000000000000000000028a1c...', miner: 'Foundry USA', txCount: 3120, size: '1.42 MB', time: '2 mins ago', chain: 'BTC' },
    { number: 28490192, hash: '0x99a1...1092', validator: 'Solana Foundation #4', txCount: 4200, time: '400 ms ago', chain: 'SOL' },
  ],
  latestTransactions: [
    { hash: '0x9a8f4c21...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', value: '145.0 ETH', status: 'CONFIRMED', risk: 98, chain: 'ETH' },
    { hash: '0x4b2c88a1...90f4', from: '0x71C7...976F', to: '0x8849...833D', value: '89.2 ETH', status: 'CONFIRMED', risk: 94, chain: 'ETH' },
    { hash: 'f8d9012a...77a1', from: '1Lbc9g52...z3q1', to: 'bc1qxy2k...0wlh', value: '14.8 BTC', status: 'CONFIRMED', risk: 92, chain: 'BTC' },
  ],
  latestSmartContracts: [
    { name: 'Tornado.Cash 100 ETH Vault', address: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', verified: true, compiler: 'Solidity v0.8.20', riskScore: 98 },
    { name: 'Uniswap V3 Router Pool', address: '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45', verified: true, compiler: 'Solidity v0.8.19', riskScore: 12 },
    { name: 'LockBit Ransomware Seizure Deposit', address: '0x3f5CE5FBFE3E9af3971dD833D26bA9b5C936f0bE', verified: false, compiler: 'Unverified Bytecode', riskScore: 94 },
  ]
};

export const networkMonitorData = [
  { chain: 'Ethereum', status: 'HEALTHY', block: '#21,940,114', avgBlockTime: '12.0s', hashrate: '940 TH/s', tps: '18.4 TPS', gasPrice: '14 Gwei', healthScore: 99 },
  { chain: 'Bitcoin', status: 'HEALTHY', block: '#894,012', avgBlockTime: '9.8m', hashrate: '620 EH/s', tps: '7.2 TPS', gasPrice: '24 sat/vB', healthScore: 98 },
  { chain: 'BNB Chain', status: 'HEALTHY', block: '#39,410,290', avgBlockTime: '3.0s', hashrate: 'PoSA Active', tps: '142.0 TPS', gasPrice: '3 Gwei', healthScore: 96 },
  { chain: 'Polygon', status: 'WARNING', block: '#58,901,230', avgBlockTime: '2.1s', hashrate: 'POS Active', tps: '89.5 TPS', gasPrice: '42 Gwei', healthScore: 84 },
  { chain: 'Solana', status: 'HEALTHY', block: '#284,901,920', avgBlockTime: '400ms', hashrate: 'PoH Active', tps: '2,450 TPS', gasPrice: '0.000005 SOL', healthScore: 99 },
  { chain: 'Avalanche', status: 'HEALTHY', block: '#42,109,200', avgBlockTime: '1.2s', hashrate: 'Snowman Consensus', tps: '64.0 TPS', gasPrice: '28 nAVAX', healthScore: 97 },
];

export const timelineEventsData = [
  { id: 'TL-101', date: '2026-07-23 14:12 UTC', type: 'Court Export', title: 'INTERPOL SAR Affidavit Exported', desc: 'Agent Sarah Connor exported signed SHA-256 evidence bundle #EX-992-B.', user: 'Agent Sarah Connor', icon: 'FileCheck' },
  { id: 'TL-102', date: '2026-07-23 13:45 UTC', type: 'Case Assigned', title: 'CASE-2026-8821 Formally Filed', desc: 'Target wallet 0x71C7...976F added to active seizure docket.', user: 'FIU Director', icon: 'Briefcase' },
  { id: 'TL-103', date: '2026-07-23 12:10 UTC', type: 'Evidence Added', title: 'Tornado Cash Zero-Knowledge Log Attached', desc: 'PCAP packet trace & deposit key witness statement uploaded.', user: 'Det. Marcus Vance', icon: 'FolderLock' },
  { id: 'TL-104', date: '2026-07-23 11:30 UTC', type: 'Risk Score Updated', title: 'Risk Recalculated to 98/100 (CRITICAL)', desc: 'GraphSAGE neural net updated peel chain depth metric +3 hops.', user: 'Risk Engine v4', icon: 'AlertTriangle' },
  { id: 'TL-105', date: '2026-07-23 10:05 UTC', type: 'Transaction Detected', title: 'High-Velocity Transfer 145 ETH', desc: 'Inflow received from Tornado Cash Pool 0x12D6...B8Fc.', user: 'Block Indexer', icon: 'ArrowRightLeft' },
  { id: 'TL-106', date: '2026-07-23 09:14 UTC', type: 'Wallet Flagged', title: 'Lazarus Group Proxy Flagged', desc: 'OFAC Sanctions List auto-match on address 0x71C7...976F.', user: 'SentinelTrace AI', icon: 'ShieldAlert' },
];

export const investigatorProfileData = {
  name: 'Agent Sarah Connor',
  role: 'Lead Cybercrime Investigator',
  agency: 'Financial Intelligence Unit (FIU-04)',
  rank: 'Level-4 Senior Special Agent',
  clearance: 'INTERPOL / EU-FIU Clearance Top Secret',
  contact: 's.connor@fiu.cyber.gov',
  avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  assignedCases: 14,
  solvedCases: 42,
  recoveredAssets: '$142.8M USD',
  aiReportsGenerated: 128,
  performanceHistory: [
    { month: 'Jan', solved: 4, recovered: 12.4 },
    { month: 'Feb', solved: 6, recovered: 18.2 },
    { month: 'Mar', solved: 5, recovered: 22.0 },
    { month: 'Apr', solved: 8, recovered: 31.5 },
    { month: 'May', solved: 7, recovered: 26.8 },
    { month: 'Jun', solved: 12, recovered: 31.9 },
  ],
  loginHistory: [
    { time: '2026-07-23 14:02 UTC', ip: '192.168.10.42 (Encrypted VPN)', location: 'FIU HQ Station #4', status: 'SUCCESS' },
    { time: '2026-07-23 08:30 UTC', ip: '192.168.10.42 (Encrypted VPN)', location: 'FIU HQ Station #4', status: 'SUCCESS' },
    { time: '2026-07-22 16:45 UTC', ip: '192.168.10.42 (Encrypted VPN)', location: 'FIU HQ Station #4', status: 'SUCCESS' },
  ],
  badges: [
    { name: 'Master Graph Investigator', desc: 'Solved > 30 complex peel chain cases', level: 'GOLD' },
    { name: 'Asset Recovery Champion', desc: 'Seized over $100M in illicit crypto', level: 'PLATINUM' },
    { name: 'OFAC Sanction Specialist', desc: 'Attributed 10+ Lazarus Group targets', level: 'DIAMOND' },
  ]
};

export const investigatorLeaderboard = [
  { rank: 1, name: 'Agent Sarah Connor', agency: 'FIU Unit 04', solved: 42, recovered: '$142.8M', efficiency: '98.4%' },
  { rank: 2, name: 'Det. Marcus Vance', agency: 'Cyber Crime Dep', solved: 38, recovered: '$94.2M', efficiency: '96.1%' },
  { rank: 3, name: 'Agent David Ross', agency: 'INTERPOL Cyber', solved: 31, recovered: '$82.5M', efficiency: '94.8%' },
  { rank: 4, name: 'Analyst Elena Rostova', agency: 'EU-FIU Taskforce', solved: 29, recovered: '$61.0M', efficiency: '95.2%' },
  { rank: 5, name: 'Agent James Chen', agency: 'CFTC Enforcement', solved: 24, recovered: '$44.5M', efficiency: '92.0%' },
];

export const xaiDiagnosticsData = {
  shapValues: [
    { feature: 'Mixer Inflow Ratio', shap: +0.42, impact: 'HIGH POSITIVE (RISK UP)' },
    { feature: 'Hop Velocity < 120s', shap: +0.28, impact: 'HIGH POSITIVE (RISK UP)' },
    { feature: 'OFAC List Match', shap: +0.22, impact: 'CRITICAL POSITIVE' },
    { feature: 'Known CEX KYC', shap: -0.15, impact: 'NEGATIVE (RISK DOWN)' },
    { feature: 'Contract Verification', shap: -0.08, impact: 'NEGATIVE (RISK DOWN)' },
  ],
  decisionTreePath: [
    'Node #0: Incoming Transfer > 100 ETH? -> TRUE (Risk Score +30)',
    'Node #3: Source is Zero-Knowledge Mixer? -> TRUE (Risk Score +40)',
    'Node #7: Outflow forwarded in < 2 mins? -> TRUE (Risk Score +20)',
    'Node #12: Target on OFAC SDN List? -> TRUE (Final Classification: 98 CRITICAL)'
  ],
  graphSageEmbeddings: [
    { node: 'Target Wallet 0x71C7', distToMixer: 0.12, distToSanction: 0.08, distToSafeCEX: 0.89 },
    { node: 'Peel Relay 0x8849', distToMixer: 0.34, distToSanction: 0.28, distToSafeCEX: 0.65 },
  ]
};
