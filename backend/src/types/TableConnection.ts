import type { ServerMessage } from '@vtt/shared';
import type { Actor } from './Actor.js';

export type TableConnection = Actor & {
  token: string | undefined;
  send: (message: ServerMessage) => void;
  endSession: () => void;
};
