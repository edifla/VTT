import type { SetupRequest } from '@vtt/shared';

export type SetupAttempt = SetupRequest & {
  address: string;
  currentToken: string | undefined;
};
