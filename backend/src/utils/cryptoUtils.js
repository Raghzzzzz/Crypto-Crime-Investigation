import crypto from 'crypto';

/**
 * SentinelTrace AI - Forensic Cryptography & Digest Engine
 * Generates SHA-256 hashes, digital signatures, UUIDs, and device fingerprints.
 */

export function calculateSha256(data) {
  if (typeof data === 'object' && !Buffer.isBuffer(data)) {
    data = JSON.stringify(data);
  }
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function generateUuid() {
  return crypto.randomUUID();
}

export function signPayload(payload, secretKey) {
  const serialized = typeof payload === 'object' ? JSON.stringify(payload) : String(payload);
  return crypto.createHmac('sha256', secretKey).update(serialized).digest('hex');
}

export function verifySignature(payload, signature, secretKey) {
  const expected = signPayload(payload, secretKey);
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export function generateDeviceFingerprint(req) {
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown Browser';
  const acceptLang = req.headers['accept-language'] || 'en-US';
  const raw = `${ip}::${userAgent}::${acceptLang}`;
  return calculateSha256(raw).slice(0, 16);
}

export default {
  calculateSha256,
  generateRandomToken,
  generateUuid,
  signPayload,
  verifySignature,
  generateDeviceFingerprint
};
