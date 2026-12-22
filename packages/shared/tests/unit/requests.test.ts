import { describe, expect, it } from 'vitest';
import {
  createPlayerRequestSchema,
  loginRequestSchema,
  setupRequestSchema,
  updatePlayerRequestSchema,
} from '../../src/index.js';

describe('requests', () => {
  it('removes spaces around the name of a player', () => {
    expect(createPlayerRequestSchema.parse({ name: '  Ana  ' })).toEqual({ name: 'Ana' });
  });

  it.each([
    { length: 1, isAccepted: true },
    { length: 30, isAccepted: true },
    { length: 31, isAccepted: false },
  ])('is $isAccepted for a name with $length characters', ({ length, isAccepted }) => {
    expect(createPlayerRequestSchema.safeParse({ name: 'a'.repeat(length) }).success).toBe(isAccepted);
  });

  it('rejects a name with only spaces', () => {
    expect(createPlayerRequestSchema.safeParse({ name: '   ' }).success).toBe(false);
  });

  it.each([
    { length: 7, isAccepted: false },
    { length: 8, isAccepted: true },
    { length: 128, isAccepted: true },
    { length: 129, isAccepted: false },
  ])('is $isAccepted for a GM password with $length characters', ({ length, isAccepted }) => {
    const request = { code: 'code', password: 'a'.repeat(length) };

    expect(setupRequestSchema.safeParse(request).success).toBe(isAccepted);
  });

  it('keeps the spaces of a password', () => {
    const request = { participantId: 'p1', password: ' a ' };

    expect(loginRequestSchema.parse(request)).toEqual(request);
  });

  it('allows a player without password to enter', () => {
    expect(loginRequestSchema.safeParse({ participantId: 'p1' }).success).toBe(true);
  });

  it('tells removing a password from keeping it', () => {
    expect(updatePlayerRequestSchema.parse({ password: null })).toEqual({ password: null });
    expect(updatePlayerRequestSchema.parse({ name: 'Ana' })).toEqual({ name: 'Ana' });
  });

  it('does not take an empty password as its removal', () => {
    expect(updatePlayerRequestSchema.safeParse({ password: '' }).success).toBe(false);
  });

  it('does not let a request choose the role', () => {
    expect(createPlayerRequestSchema.safeParse({ name: 'Ana', role: 'gm' }).success).toBe(false);
  });
});
