import type { GridPosition } from './GridPosition.js';
import type { Surroundings } from './Surroundings.js';

export type Sight = Surroundings & {
  viewers: readonly GridPosition[];
};
