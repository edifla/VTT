import { describe, expect, it } from 'vitest';
import { isSmooth, summarizeFrames } from '../../src/frameSummary.ts';

function createSamples(count: number, intervalMs: number) {
  return Array.from({ length: count }, () => ({ intervalMs, workMs: 2 }));
}

describe('frame summary', () => {
  it('averages the frames and finds the slow ones', () => {
    const samples = [...createSamples(90, 10), ...createSamples(10, 110)];

    const summary = summarizeFrames(samples);

    expect(summary).toEqual({ frames: 100, averageFps: 50, slowFrameMs: 110, averageWorkMs: 2 });
  });

  it('refuses an empty measurement', () => {
    expect(() => summarizeFrames([])).toThrow('No frames were measured');
  });

  it.each([
    { averageFps: 60, slowFrameMs: 16.7, expected: true },
    { averageFps: 58, slowFrameMs: 20, expected: true },
    { averageFps: 57.9, slowFrameMs: 16.7, expected: false },
    { averageFps: 60, slowFrameMs: 20.1, expected: false },
  ])('is $expected for $averageFps fps with slow frames of $slowFrameMs ms', ({ expected, ...values }) => {
    expect(isSmooth({ frames: 100, averageWorkMs: 2, ...values })).toBe(expected);
  });
});
