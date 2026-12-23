import { rename } from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { moveIntoPlace } from '../../../src/data/jsonFile.js';

vi.mock('node:fs/promises', async (importOriginal) => ({ ...(await importOriginal<object>()), rename: vi.fn() }));
vi.mock('node:timers/promises', () => ({ setTimeout: () => Promise.resolve() }));

function createError(code: string): Error {
  return Object.assign(new Error(code), { code });
}

describe('moveIntoPlace', () => {
  const move = vi.mocked(rename);

  beforeEach(() => {
    move.mockResolvedValue(undefined);
  });

  afterEach(() => {
    move.mockReset();
  });

  it.each(['EPERM', 'EACCES', 'EBUSY'])('tries again when Windows holds the file with %s', async (code) => {
    move.mockRejectedValueOnce(createError(code)).mockRejectedValueOnce(createError(code));

    await moveIntoPlace('new', 'old');

    expect(move).toHaveBeenCalledTimes(3);
  });

  it('gives up when the file is never released', async () => {
    move.mockRejectedValue(createError('EBUSY'));

    await expect(moveIntoPlace('new', 'old')).rejects.toThrow('EBUSY');
    expect(move).toHaveBeenCalledTimes(6);
  });

  it('does not repeat other failures', async () => {
    move.mockRejectedValue(createError('ENOSPC'));

    await expect(moveIntoPlace('new', 'old')).rejects.toThrow('ENOSPC');
    expect(move).toHaveBeenCalledOnce();
  });
});
