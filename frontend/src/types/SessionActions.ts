import type { LoginRequest } from '@vtt/shared';

export type SessionActions = {
  refresh: () => Promise<void>;
  setUp: (code: string, password: string) => Promise<void>;
  enter: (login: LoginRequest) => Promise<void>;
  leave: () => Promise<void>;
  expire: () => Promise<void>;
};
