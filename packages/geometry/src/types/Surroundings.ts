import type { LightSource } from './LightSource.js';
import type { Segment } from './Segment.js';

export type Surroundings = {
  lights: readonly LightSource[];
  walls: readonly Segment[];
};
