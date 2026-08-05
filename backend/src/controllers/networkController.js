export const getNetworkTelemetry = (req, res) => {
  res.json({
    success: true,
    data: [
      { chain: 'Ethereum', status: 'HEALTHY', block: '#21,940,114', latency: '14ms', tps: '18.4 TPS', gasPrice: '14 Gwei' },
      { chain: 'Bitcoin', status: 'HEALTHY', block: '#894,012', latency: '22ms', tps: '7.2 TPS', gasPrice: '24 sat/vB' },
      { chain: 'Polygon', status: 'WARNING', block: '#58,901,230', latency: '42ms', tps: '89.5 TPS', gasPrice: '42 Gwei' },
      { chain: 'BNB Chain', status: 'HEALTHY', block: '#39,410,290', latency: '18ms', tps: '142.0 TPS', gasPrice: '3 Gwei' },
      { chain: 'Solana', status: 'HEALTHY', block: '#284,901,920', latency: '8ms', tps: '2,450 TPS', gasPrice: '0.000005 SOL' },
      { chain: 'Avalanche', status: 'HEALTHY', block: '#42,109,200', latency: '12ms', tps: '64.0 TPS', gasPrice: '28 nAVAX' }
    ]
  });
};
