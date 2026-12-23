import { describe, expect, it } from 'vitest';
import { hashPassword, isPasswordCorrect } from '../../../src/services/passwordService.js';

describe('passwordService', () => {
  it('accepts the password that was stored', async () => {
    const stored = await hashPassword('tocha acesa');

    const isCorrect = await isPasswordCorrect('tocha acesa', stored);

    expect(isCorrect).toBe(true);
  });

  it.each(['tocha apagada', 'Tocha acesa', 'tocha acesa ', ''])('refuses the wrong password "%s"', async (wrong) => {
    const stored = await hashPassword('tocha acesa');

    const isCorrect = await isPasswordCorrect(wrong, stored);

    expect(isCorrect).toBe(false);
  });

  it('uses a different salt for each password and never stores the text', async () => {
    const [first, second] = await Promise.all([hashPassword('tocha acesa'), hashPassword('tocha acesa')]);

    expect(first).not.toBe(second);
    expect(first).toMatch(/^scrypt\$16384\$8\$5\$[\w-]{22}\$[\w-]{43}$/);
  });

  it('accepts the same accent typed on another system', async () => {
    const stored = await hashPassword('po\u00e7\u00e3o');

    const isCorrect = await isPasswordCorrect('poc\u0327a\u0303o', stored);

    expect(isCorrect).toBe(true);
  });

  it('still accepts a password stored with another cost', async () => {
    const stored = 'scrypt$1024$8$1$c2FsdHNhbHRzYWx0c2FsdA$Id9PoKl-t75gw7r_GtO09QpmajXBAJifecYh3UsHj7Q';

    const isCorrect = await isPasswordCorrect('tocha acesa', stored);

    expect(isCorrect).toBe(true);
  });

  it('does not accept any password when the stored one is damaged', async () => {
    const attempt = isPasswordCorrect('tocha acesa', 'scrypt$32768$8$3$');

    await expect(attempt).rejects.toThrow('A stored password is damaged');
  });
});
