import dotenv from 'dotenv';
dotenv.config();

/**
 * SentinelTrace AI - Environment Variable Configuration & Validation Engine
 * Validates and provides fallback defaults for production deployment.
 */
export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  
  // JWT & Security Secrets
  JWT_SECRET: process.env.JWT_SECRET || 'sentineltrace_jwt_access_secret_fiu_2026_secure',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  REFRESH_SECRET: process.env.REFRESH_SECRET || 'sentineltrace_jwt_refresh_secret_fiu_2026_secure',
  REFRESH_EXPIRES_IN: process.env.REFRESH_EXPIRES_IN || '7d',
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'sentineltrace_cookie_signature_secret_2026',
  
  // Database Configuration
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sentineltrace_db?schema=public',
  
  // Graph Database (Neo4j)
  NEO4J_URI: process.env.NEO4J_URI || 'bolt://localhost:7687',
  NEO4J_USER: process.env.NEO4J_USER || 'neo4j',
  NEO4J_PASSWORD: process.env.NEO4J_PASSWORD || 'sentineltrace_neo4j_password',
  
  // Redis Cache & Worker Queue
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Blockchain RPC Providers (Public / Private Gateways)
  ETH_RPC_URL: process.env.ETH_RPC_URL || 'https://cloudflare-eth.com',
  BTC_MEMPOOL_URL: process.env.BTC_MEMPOOL_URL || 'https://mempool.space/api',
  SOLANA_RPC_URL: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  POLYGON_RPC_URL: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
  BSC_RPC_URL: process.env.BSC_RPC_URL || 'https://bsc-dataseed.binance.org',
  ARBITRUM_RPC_URL: process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc',
  OPTIMISM_RPC_URL: process.env.OPTIMISM_RPC_URL || 'https://mainnet.optimism.io',
  AVALANCHE_RPC_URL: process.env.AVALANCHE_RPC_URL || 'https://api.avax.network/ext/bc/C/rpc',
  TRON_RPC_URL: process.env.TRON_RPC_URL || 'https://api.trongrid.io',

  // Rate Limiting Config
  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_AUTH: process.env.NODE_ENV === 'production' ? 10 : 500, // 500 in dev
  RATE_LIMIT_MAX_API: 1000,             // 1000 general requests per window
  
  // CORS Allowed Origins
  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000,http://localhost:5000').split(',')
};

export default ENV;
