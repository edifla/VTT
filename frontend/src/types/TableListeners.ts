import type { Presence } from '@vtt/shared';

export type TableListeners = {
  onPresence: (participants: Presence[]) => void;
  onDisconnected: () => void;
  onSessionOver: () => void;
  onRefused: () => void;
};
