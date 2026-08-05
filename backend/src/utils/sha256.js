import crypto from 'crypto';

export function calculateSHA256(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}
