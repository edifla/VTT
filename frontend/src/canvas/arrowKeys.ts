import type { Point } from '@vtt/geometry';
import type { PressedKey } from '../types/PressedKey';

const DIRECTIONS: Partial<Record<string, Point>> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

export function getArrowDirection({ key, altKey, ctrlKey, metaKey, shiftKey }: PressedKey): Point | null {
  if (altKey || ctrlKey || metaKey || shiftKey) return null;
  return DIRECTIONS[key] ?? null;
}
