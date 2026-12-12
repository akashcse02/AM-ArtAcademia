import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema, updateProfileSchema } from './index.js';

describe('shared account schemas', () => {
  it('accepts a valid registration payload', () => {
    expect(registerSchema.safeParse({ name: 'Amina Rahman', email: 'amina@example.com', password: 'studioPass123' }).success).toBe(true);
  });

  it('rejects short passwords', () => {
    expect(registerSchema.safeParse({ name: 'Amina', email: 'amina@example.com', password: 'short' }).success).toBe(false);
  });

  it('normalizes whitespace around email', () => {
    const parsed = loginSchema.safeParse({ email: '  amina@example.com ', password: 'studioPass123' });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.email).toBe('amina@example.com');
  });

  it('requires at least one profile field', () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(false);
    expect(updateProfileSchema.safeParse({ theme: 'night' }).success).toBe(true);
  });
});
