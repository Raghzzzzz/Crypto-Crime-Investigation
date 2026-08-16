import { ENV } from './envConfig.js';
import logger from '../utils/logger.js';

let prismaInstance = null;
let isConnected = false;

// Attempt dynamic import of PrismaClient to prevent boot failure if ungenerated
try {
  const { PrismaClient } = await import('@prisma/client');
  if (PrismaClient) {
    prismaInstance = new PrismaClient({
      datasources: {
        db: {
          url: ENV.DATABASE_URL
        }
      },
      log: ['error']
    });
  }
} catch (err) {
  logger.warn('[Prisma] Client initialization running in resilient fallback mode: ' + err.message);
}

/**
 * Verify Database Connectivity
 */
export const checkDatabaseHealth = async () => {
  if (!prismaInstance) {
    return { connected: false, mode: 'IN_MEMORY_FALLBACK' };
  }
  try {
    await prismaInstance.$queryRaw`SELECT 1`;
    isConnected = true;
    return { connected: true, mode: 'POSTGRESQL_PRISMA' };
  } catch (err) {
    isConnected = false;
    return { connected: false, mode: 'IN_MEMORY_FALLBACK', error: err.message };
  }
};

export const isPrismaAvailable = () => isConnected;
export const prisma = prismaInstance;

export default {
  prisma,
  isPrismaAvailable,
  checkDatabaseHealth
};
