import { vi } from 'vitest';

export function createListeners() {
  return {
    onScene: vi.fn(), onView: vi.fn(), onPresence: vi.fn(), onDisconnected: vi.fn(), onSessionOver: vi.fn(), onRefused: vi.fn(),
  };
}
