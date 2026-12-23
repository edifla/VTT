import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { JsonDocument } from '../../../src/data/JsonDocument.js';
import { writeJsonAtomically } from '../../../src/data/jsonFile.js';

vi.mock('../../../src/data/jsonFile.js', () => ({ writeJsonAtomically: vi.fn() }));

const FILE = { path: 'scene.json', schema: z.object({ turn: z.number() }) };

describe('JsonDocument', () => {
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
  });

  it('shows a change at once and writes it within 250 ms', async () => {
    document.set({ turn: 1 });

    const shown = document.get();
    await vi.advanceTimersByTimeAsync(250);

    expect(shown).toEqual({ turn: 1 });
    expect(write).toHaveBeenCalledExactlyOnceWith('scene.json', { turn: 1 });
  });

  it('does not postpone the write while changes keep coming', async () => {
    document.set({ turn: 1 });
    await vi.advanceTimersByTimeAsync(200);
    document.set({ turn: 2 });

    await vi.advanceTimersByTimeAsync(50);

    expect(write).toHaveBeenCalledExactlyOnceWith('scene.json', { turn: 2 });
  });

  it('writes pending changes immediately when asked', async () => {
    document.set({ turn: 1 });

    await document.flush();
    await vi.advanceTimersByTimeAsync(1000);

    expect(write).toHaveBeenCalledExactlyOnceWith('scene.json', { turn: 1 });
  });

  it('writes nothing without changes', async () => {
    await document.flush();

    expect(write).not.toHaveBeenCalled();
  });

  it('never writes two versions at the same time', async () => {
    const first = Promise.withResolvers<undefined>();
    write.mockReturnValueOnce(first.promise);
    document.set({ turn: 1 });
    const firstFlush = document.flush();
    await vi.advanceTimersByTimeAsync(0);
    document.set({ turn: 2 });
    const secondFlush = document.flush();

    await vi.advanceTimersByTimeAsync(0);
    const callsWhileBusy = write.mock.calls.length;
    first.resolve(undefined);
    await Promise.all([firstFlush, secondFlush]);

    expect(callsWhileBusy).toBe(1);
    expect(write).toHaveBeenLastCalledWith('scene.json', { turn: 2 });
  });
});
