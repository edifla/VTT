import { vi } from 'vitest';
import type { Camera } from '../../src/types/Camera';

const CAMERA: Camera = { x: 10, y: 20, zoom: 0.5 };

export function createOpenedMap() {
  const follow = vi.fn((show: (camera: Camera) => void) => {
    show(CAMERA);
    return () => undefined;
  });
  return {
    camera: { zoomIn: vi.fn(), zoomOut: vi.fn(), showWholeMap: vi.fn(), pan: vi.fn(), reveal: vi.fn(), follow },
    update: vi.fn(),
    close: vi.fn(),
  };
}
