export const sampleWalletDetails = {
  address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  blockchain: 'Ethereum',
  riskScore: 98,
  balance: '450.25 ETH ($1,575,875.00 USD)',
  category: 'High-Risk Mixer Outflow',
  country: 'North Korea (OFAC Proxy)',
  txCount: 142,
  firstSeen: '2026-01-12 04:12 UTC',
  lastSeen: '2026-07-23 14:02 UTC',
  knownTags: ['Tornado Cash Depositor', 'Peel Chain Origin', 'Lazarus Group Suspect', 'OFAC Alerted'],
  aiExplanation: 'Address exhibits automated high-velocity peel chain behavior. 85% of incoming funds originated from Tornado Cash pool 0x12D6... and were immediately divided into 10 smaller tranches transmitted across 4 sub-layer addresses within 120 seconds.',
  connectedWallets: [
    { address: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', amount: '145.0 ETH', relation: 'Mixer Origin (Inbound)' },
    { address: '0x88496102a0F8821a00743712cE6d9bB1B5616B8Fc', amount: '89.2 ETH', relation: 'Intermediate Peel Hop (Outbound)' },
    { address: '0x3f5C8821A04A9E220743712cE6d9bB1B5616B8Fc', amount: '55.8 ETH', relation: 'CEX Deposit Node (Outbound)' }
  ],
  transactions: [
    { hash: '0x9a8f4c21...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', amount: '145.0 ETH', fee: '0.0042 ETH', time: '12 mins ago', risk: 98 },
    { hash: '0x4b2c88a1...90f4', from: '0x71C7...976F', to: '0x8849...833D', amount: '89.2 ETH', fee: '0.0031 ETH', time: '8 mins ago', risk: 94 }
  ]
};

export const sampleTransactionDetails = {
  hash: '0x9a8f4c2188219012384710293847102938471029384710293847102931c2',
  blockchain: 'Ethereum',
  from: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc',
  to: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  amount: '145.00 ETH ($507,500.00 USD)',
  gasFee: '0.0042 ETH ($14.70 USD)',
  timestamp: '2026-07-23 14:02:18 UTC',
  riskScore: 98,
  graphPath: [
    'Tornado Cash Pool (0x12D6...)',
    '-> Lazarus Hop Wallet #4 (0x71C7...)',
    '-> Unidentified Shell Wallet (0x8849...)',
    '-> Binance Deposit Wallet (0x3f5C...)'
  ],
  aiAnalysis: 'Transaction payload shows automated flash-block inclusion tip of 500 Gwei designed to front-run automated DEX freeze events. Source address is linked to OFAC Specially Designated Nationals (SDN) List.'
};

export const blockchainExplorerData = {
  latestBlocks: [
    { number: 21940114, hash: '0x7a8c...9012', miner: 'Ethermine Pool', txCount: 184, gasUsed: '14.8M', time: '8 secs ago', chain: 'ETH' },
    { number: 21940113, hash: '0x3f12...44a1', miner: 'f2pool', txCount: 210, gasUsed: '14.2M', time: '20 secs ago', chain: 'ETH' },
    { number: 894012, hash: '000000000000000000028a1c...', miner: 'Foundry USA', txCount: 3120, size: '1.42 MB', time: '2 mins ago', chain: 'BTC' }
  ],
  latestTransactions: [
    { hash: '0x9a8f4c21...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', value: '145.0 ETH', status: 'CONFIRMED', risk: 98, chain: 'ETH' },
    { hash: '0x4b2c88a1...90f4', from: '0x71C7...976F', to: '0x8849...833D', value: '89.2 ETH', status: 'CONFIRMED', risk: 94, chain: 'ETH' }
  ],
  latestSmartContracts: [
    { name: 'Tornado.Cash 100 ETH Vault', address: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', verified: true, compiler: 'Solidity v0.8.20', riskScore: 98 },
    { name: 'Uniswap V3 Router Pool', address: '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45', verified: true, compiler: 'Solidity v0.8.19', riskScore: 12 }
  ]
};

export const graphNodesData = [
  { id: 'wallet-1', type: 'customWallet', position: { x: 100, y: 150 }, data: { label: 'Tornado Cash Pool', address: '0x12D6...B8Fc', riskScore: 98, type: 'Mixer', riskCategory: 'Mixer' } },
  { id: 'wallet-2', type: 'customWallet', position: { x: 400, y: 150 }, data: { label: 'Lazarus Target', address: '0x71C7...976F', riskScore: 98, type: 'High Risk', riskCategory: 'High Risk' } },
  { id: 'wallet-3', type: 'customWallet', position: { x: 700, y: 80 }, data: { label: 'Peel Hop Relay #1', address: '0x8849...833D', riskScore: 94, type: 'High Risk', riskCategory: 'High Risk' } },
  { id: 'wallet-4', type: 'customWallet', position: { x: 700, y: 250 }, data: { label: 'CEX Deposit Node', address: '0x3f5C...5616', riskScore: 35, type: 'Exchange', riskCategory: 'Exchange' } }
];

export const graphEdgesData = [
  { id: 'e1-2', source: 'wallet-1', target: 'wallet-2', animated: true, label: '145.0 ETH' },
  { id: 'e2-3', source: 'wallet-2', target: 'wallet-3', animated: true, label: '89.2 ETH' },
  { id: 'e2-4', source: 'wallet-2', target: 'wallet-4', animated: true, label: '55.8 ETH' }
];

export const aiModelMetrics = {
  precision: '98.4%',
  recall: '97.1%',
  f1Score: '0.977',
  rocAuc: '0.992',
  featureImportance: [
    { feature: 'Mixer Interaction Depth', importance: 92 },
    { feature: 'Rapid Hop Velocity', importance: 84 },
    { feature: 'OFAC Sanctions List Match', importance: 96 },
    { feature: 'Peel Chain Structure', importance: 78 },
    { feature: 'Zero-Knowledge Proof Log', importance: 71 },
    { feature: 'Non-Standard Gas Cap', importance: 56 }
  ],
  confusionMatrix: {
    truePositive: 1420,
    falsePositive: 23,
    falseNegative: 41,
    trueNegative: 18450
  }
};

export const xaiDiagnosticsData = {
  shapValues: [
    { feature: 'Mixer Inflow Ratio', shap: 0.42, impact: 'HIGH POSITIVE (RISK UP)' },
    { feature: 'Hop Velocity < 120s', shap: 0.28, impact: 'HIGH POSITIVE (RISK UP)' },
    { feature: 'OFAC List Match', shap: 0.22, impact: 'CRITICAL POSITIVE' },
    { feature: 'Known CEX KYC', shap: -0.15, impact: 'NEGATIVE (RISK DOWN)' }
  ],
  decisionTreePath: [
    'IF Inflow_Source == "Tornado_Cash_Pool" (TRUE)',
    'AND Outflow_Relays >= 3 (TRUE)',
    'AND Hop_Time <= 120s (TRUE)',
    'THEN CLASSIFY AS "LAZARUS_LAUNDERING_CLUSTER" (CONFIDENCE: 98.7%)'
  ]
};

export const auditLogs = [
  { id: 'LOG-9921', user: 'Agent Sarah Connor (FIU-04)', action: 'CASE_FILE_EXPORT', details: 'Exported affidavit PDF for case CASE-2026-8821', resource: 'CASE-2026-8821', ip: '192.168.1.104', timestamp: '2026-07-23 14:15 UTC', status: 'SUCCESS', sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
  { id: 'LOG-9920', user: 'Det. Marcus Vance (Cyber-Dep)', action: 'DASHBOARD_QUERY', details: 'Searched address 0x71C7...976F on multi-chain indexer', resource: '0x71C7...976F', ip: '192.168.1.112', timestamp: '2026-07-23 13:50 UTC', status: 'SUCCESS', sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08' },
  { id: 'LOG-9919', user: 'SYSTEM_AUTOPILOT_BOT', action: 'OFFICIAL_OFAC_SYNC', details: 'Synchronized OFAC SDN List v4.12 database', resource: 'OFAC_SDN_LIST_V4', ip: '127.0.0.1', timestamp: '2026-07-23 12:00 UTC', status: 'SUCCESS', sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b' }
];

export const auditLogsData = auditLogs;
