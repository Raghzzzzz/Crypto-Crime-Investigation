import { sampleTransactionDetails } from '../data/mockData.js';

export const getTransactionByHash = (req, res) => {
  const { hash } = req.params;
  res.json({
    success: true,
    data: {
      hash: hash || sampleTransactionDetails.hash,
      from: sampleTransactionDetails.from,
      to: sampleTransactionDetails.to,
      amount: sampleTransactionDetails.amount,
      gasFee: sampleTransactionDetails.gasFee,
      timestamp: sampleTransactionDetails.timestamp,
      riskScore: sampleTransactionDetails.riskScore,
      blockchain: sampleTransactionDetails.blockchain,
      graphPath: sampleTransactionDetails.graphPath,
      aiAnalysis: sampleTransactionDetails.aiAnalysis,
      status: 'CONFIRMED',
      confirmations: 1428,
      nonce: 42,
      priorityFee: '2.5 Gwei'
    }
  });
};

export const traceTransaction = (req, res) => {
  const { hash } = req.body;
  res.json({
    success: true,
    data: {
      hash: hash || sampleTransactionDetails.hash,
      executionPath: sampleTransactionDetails.graphPath || [
        'Mixer 0x12D6',
        '-> Hop Target 0x71C7',
        '-> Relay 0x8849',
        '-> Exchange Deposit 0x3f5C'
      ],
      hopCount: 4,
      totalValue: '145.00 ETH ($507,500.00 USD)',
      riskCategory: 'High Velocity Mixer Obfuscation',
      status: 'TRACED'
    }
  });
};

export const getLatestTransactions = (req, res) => {
  res.json({
    success: true,
    data: [
      { hash: '0x9a8f4c21...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', value: '145.0 ETH', status: 'CONFIRMED', risk: 98, chain: 'ETH' },
      { hash: '0x4b2c88a1...90f4', from: '0x71C7...976F', to: '0x8849...833D', value: '89.2 ETH', status: 'CONFIRMED', risk: 94, chain: 'ETH' }
    ]
  });
};
