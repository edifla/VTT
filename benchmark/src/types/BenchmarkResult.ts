import type { FrameSummary } from './FrameSummary.ts';

export type BenchmarkResult = {
  graphics: string;
  fixedCamera: FrameSummary;
  movingCamera: FrameSummary;
};
