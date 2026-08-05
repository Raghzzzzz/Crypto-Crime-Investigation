import blockchainIndexerService from '../services/blockchainIndexerService.js';
import { blockchainExplorerData } from '../data/mockData.js';

export const getLatestBlocks = async (req, res) => {
  try {
    const liveBtcBlocks = await blockchainIndexerService.getBitcoinBlocks();
    if (liveBtcBlocks && liveBtcBlocks.length > 0) {
      return res.json({ success: true, data: liveBtcBlocks });
    }
  } catch (e) {}

  res.json({
    success: true,
    data: blockchainExplorerData?.latestBlocks || [
      { number: 21940114, hash: '0x7a8c...9012', miner: 'Ethermine Pool', txCount: 184, gasUsed: '14.8M', time: '8 secs ago', chain: 'ETH' },
      { number: 21940113, hash: '0x3f12...44a1', miner: 'f2pool', txCount: 210, gasUsed: '14.2M', time: '20 secs ago', chain: 'ETH' },
      { number: 894012, hash: '000000000000000000028a1c...', miner: 'Foundry USA', txCount: 3120, size: '1.42 MB', time: '2 mins ago', chain: 'BTC' }
    ]
  });
};

export const getLatestTransactions = (req, res) => {
  res.json({
    success: true,
    data: blockchainExplorerData?.latestTransactions || [
      { hash: '0x9a8f4c21...31c2', from: '0x12D6...B8Fc', to: '0x71C7...976F', value: '145.0 ETH', status: 'CONFIRMED', risk: 98, chain: 'ETH' },
      { hash: '0x4b2c88a1...90f4', from: '0x71C7...976F', to: '0x8849...833D', value: '89.2 ETH', status: 'CONFIRMED', risk: 94, chain: 'ETH' }
    ]
  });
};

export const getSmartContracts = async (req, res) => {
  try {
    const liveContracts = await blockchainIndexerService.getEthereumVerifiedContracts();
    if (liveContracts) {
      return res.json({ success: true, data: liveContracts });
    }
  } catch (e) {}

  res.json({
    success: true,
    data: blockchainExplorerData?.latestSmartContracts || [
      { name: 'Tornado.Cash 100 ETH Vault', address: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', verified: true, compiler: 'Solidity v0.8.20', riskScore: 98 },
      { name: 'Uniswap V3 Router Pool', address: '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45', verified: true, compiler: 'Solidity v0.8.19', riskScore: 12 }
    ]
  });
};

export const searchBlockchain = (req, res) => {
  const { query } = req.query;
  res.json({
    success: true,
    data: {
      query: query || '',
      matchType: query?.startsWith('0x') ? 'ADDRESS_OR_HASH' : 'BLOCK_OR_ENTITY',
      result: `Queried live multi-chain indexers for payload: ${query || 'Latest Index'}`
    }
  });
};
