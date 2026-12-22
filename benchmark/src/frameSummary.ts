import type { FrameSample } from './types/FrameSample.ts';
import type { FrameSummary } from './types/FrameSummary.ts';

const MS_PER_SECOND = 1000;
const SLOW_PORTION = 0.95;
const LOWEST_FPS = 58;
const LONGEST_FRAME_MS = 20;

function getAverage(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function summarizeFrames(samples: readonly FrameSample[]): FrameSummary {
  if (samples.length === 0) throw new Error('No frames were measured');
  const intervals = samples.map(({ intervalMs }) => intervalMs).sort((a, b) => a - b);
  return {
    frames: samples.length,
    averageFps: MS_PER_SECOND / getAverage(intervals),
    slowFrameMs: intervals.at(Math.ceil(intervals.length * SLOW_PORTION) - 1) ?? 0,
    averageWorkMs: getAverage(samples.map(({ workMs }) => workMs)),
  };
}

export function isSmooth({ averageFps, slowFrameMs }: FrameSummary): boolean {
  return averageFps >= LOWEST_FPS && slowFrameMs <= LONGEST_FRAME_MS;
}
