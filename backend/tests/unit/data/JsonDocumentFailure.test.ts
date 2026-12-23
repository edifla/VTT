import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { logger } from '../../../src/config/logger.js';
import { JsonDocument } from '../../../src/data/JsonDocument.js';
import { writeJsonAtomically } from '../../../src/data/jsonFile.js';

vi.mock('../../../src/data/jsonFile.js', () => ({ writeJsonAtomically: vi.fn() }));

const FILE = { path: 'scene.json', schema: z.object({ turn: z.number() }) };

describe('JsonDocument failures', () => {
  const write = vi.mocked(writeJsonAtomically);
  let document: JsonDocument<{ turn: number }>;

  beforeEach(() => {
    vi.useFakeTimers();
    write.mockResolvedValue(undefined);
    document = new JsonDocument(FILE, { turn: 0 });
  });

  afterEach(() => {
    vi.useRealTimers();
    write.mockReset();
    vi.restoreAllMocks();
  });

  it('reports a failed write and tries again', async () => {
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    write.mockRejectedValueOnce(new Error('disk full'));
    document.set({ turn: 1 });

    await vi.advanceTimersByTimeAsync(250);
    await vi.advanceTimersByTimeAsync(5000);

    expect(logError).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('scene.json'), expect.any(Error));
    expect(write).toHaveBeenCalledTimes(2);
    expect(write).toHaveBeenLastCalledWith('scene.json', { turn: 1 });
  });

  it('tries again when a write requested by someone else fails', async () => {
    write.mockRejectedValueOnce(new Error('disk full'));
    document.set({ turn: 1 });
    await expect(document.flush()).rejects.toThrow('disk full');

    await vi.advanceTimersByTimeAsync(5000);

    expect(write).toHaveBeenCalledTimes(2);
    expect(write).toHaveBeenLastCalledWith('scene.json', { turn: 1 });
  });

  it('keeps the newest version when an older write fails', async () => {
    write.mockImplementationOnce(() => {
      document.set({ turn: 2 });
      return Promise.reject(new Error('disk full'));
    });
    document.set({ turn: 1 });

    await expect(document.flush()).rejects.toThrow('disk full');
    await document.flush();

    expect(write).toHaveBeenLastCalledWith('scene.json', { turn: 2 });
  });

  it('refuses a change that could not be read back', () => {
    const change = () => document.set({ turn: 'one' } as never);

    expect(change).toThrow();
    expect(document.get()).toEqual({ turn: 0 });
  });
});
