/**
 * SentinelTrace AI - Enterprise Structured Logger Engine
 * Provides distinct categorical log streams: APP, SECURITY, AUDIT, BLOCKCHAIN, ERROR.
 */

const LOG_LEVELS = {
  INFO: '\x1b[32m[INFO]\x1b[0m',
  WARN: '\x1b[33m[WARN]\x1b[0m',
  ERROR: '\x1b[31m[ERROR]\x1b[0m',
  SECURITY: '\x1b[35m[SECURITY]\x1b[0m',
  AUDIT: '\x1b[36m[AUDIT]\x1b[0m',
  BLOCKCHAIN: '\x1b[34m[BLOCKCHAIN]\x1b[0m'
};

function formatLog(level, category, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const metaStr = Object.keys(meta).length ? ` | Meta: ${JSON.stringify(meta)}` : '';
  return `${LOG_LEVELS[level] || level} [${timestamp}] [${category}] ${message}${metaStr}`;
}

export const logger = {
  info: (message, meta = {}, category = 'APP') => {
    console.log(formatLog('INFO', category, message, meta));
  },
  warn: (message, meta = {}, category = 'APP') => {
    console.warn(formatLog('WARN', category, message, meta));
  },
  error: (message, meta = {}, category = 'ERROR') => {
    console.error(formatLog('ERROR', category, message, meta));
  },
  security: (message, meta = {}) => {
    console.warn(formatLog('SECURITY', 'ZERO_TRUST', message, meta));
  },
  audit: (message, meta = {}) => {
    console.log(formatLog('AUDIT', 'COMPLIANCE', message, meta));
  },
  blockchain: (message, meta = {}) => {
    console.log(formatLog('BLOCKCHAIN', 'INDEXER', message, meta));
  }
};

export default logger;
