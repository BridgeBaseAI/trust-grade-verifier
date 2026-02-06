import { describe, expect, it, vi } from 'vitest';
import { generateSHA256Hash } from '../services/crypto';

describe('Document Services', () => {
  it('should generate valid SHA-256 hash', () => {
    const testData = 'test document content';
    const hash = generateSHA256Hash(testData);

    expect(hash).toBeDefined();
    expect(hash).toHaveLength(64);
    expect(/^[a-f0-9]{64}$/.test(hash)).toBe(true);
  });

  it('should generate consistent hashes for same content', () => {
    const testData = 'consistent test';
    const hash1 = generateSHA256Hash(testData);
    const hash2 = generateSHA256Hash(testData);

    expect(hash1).toBe(hash2);
  });

  it('should generate different hashes for different content', () => {
    const hash1 = generateSHA256Hash('content1');
    const hash2 = generateSHA256Hash('content2');

    expect(hash1).not.toBe(hash2);
  });

  it('should handle buffer input', () => {
    const buffer = Buffer.from('test data');
    const hash = generateSHA256Hash(buffer);

    expect(hash).toBeDefined();
    expect(hash).toHaveLength(64);
  });
});
