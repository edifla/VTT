import { vi } from 'vitest';

export function createOpenedMap() {
  return {
    camera: { zoomIn: vi.fn(), zoomOut: vi.fn(), showWholeMap: vi.fn(), pan: vi.fn() },
    update: vi.fn(),
    close: vi.fn(),
  };
}
