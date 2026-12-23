import type { LoginRequest } from '@vtt/shared';

export type LoginAttempt = LoginRequest & {
  address: string;
  currentToken: string | undefined;
};
