import type { Bounds } from './Bounds.js';
import type { Segment } from './Segment.js';

export type SightArea = {
  bounds: Bounds;
  walls: readonly Segment[];
};
