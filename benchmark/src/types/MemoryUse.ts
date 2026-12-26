import type { MemoryChange } from './MemoryChange.ts';

export type MemoryUse = {
  tab: MemoryChange;
  graphics: MemoryChange;
  server: MemoryChange;
};
