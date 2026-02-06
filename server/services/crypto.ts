import crypto from 'crypto';

export function generateSHA256Hash(data: Buffer | string): string {
  const buffer = typeof data === 'string' ? Buffer.from(data) : data;
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function generateProof(fileHash: string, timestamp: number): {
  hash: string;
  timestamp: number;
  algorithm: string;
} {
  return {
    hash: fileHash,
    timestamp: timestamp,
    algorithm: 'SHA-256',
  };
}

export function verifyFileIntegrity(
  uploadedHash: string,
  storedHash: string
): boolean {
  return uploadedHash.toLowerCase() === storedHash.toLowerCase();
}
