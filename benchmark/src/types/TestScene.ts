import type { SightArea, Surroundings } from '@vtt/geometry';

export type TestScene = {
  size: number;
  surroundings: Surroundings;
  area: SightArea;
};
