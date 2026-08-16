/**
 * SentinelTrace AI - In-Memory / Redis-Ready Caching Engine
 * Provides high-speed TTL caching for high-frequency RPC blocks, risk scores, and telemetry.
 */

class CacheService {
  constructor() {
    this.cache = new Map();
    this.stats = { hits: 0, misses: 0, sets: 0 };
  }

  set(key, value, ttlSeconds = 60) {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.cache.set(key, { value, expiresAt });
    this.stats.sets++;
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    return entry.value;
  }

  has(key) {
    return this.get(key) !== null;
  }

  delete(key) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }

  getStats() {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests ? `${((this.stats.hits / totalRequests) * 100).toFixed(1)}%` : '0%';
    return {
      size: this.cache.size,
      ...this.stats,
      hitRate
    };
  }
}

export const cacheService = new CacheService();
export default cacheService;
