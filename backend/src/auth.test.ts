import { describe, expect, it } from 'vitest';
import { hashToken } from './auth.js';

describe('refresh token hashing', () => {
  it('is deterministic for the same token', () => {
    expect(hashToken('test-refresh-token')).toBe(hashToken('test-refresh-token'));
  });

  it('does not return the raw refresh token', () => {
    expect(hashToken('test-refresh-token')).not.toBe('test-refresh-token');
  });
});
