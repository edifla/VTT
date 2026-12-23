import type { CreatePlayerRequest, UpdatePlayerRequest } from '@vtt/shared';

export type PlayerActions = {
  reload: () => Promise<void>;
  add: (request: CreatePlayerRequest) => Promise<void>;
  change: (id: string, request: UpdatePlayerRequest) => Promise<void>;
  remove: (id: string) => Promise<void>;
};
