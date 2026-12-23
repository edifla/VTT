import type { ServerMessage } from '@vtt/shared';

export type TableConnection = {
  token: string | undefined;
  participantId: string;
  isGm: boolean;
  send: (message: ServerMessage) => void;
  endSession: () => void;
};
