import type { ClientMessage } from '@vtt/shared';

type WithoutId<T> = T extends unknown ? Omit<T, 'commandId'> : never;

export type TableCommand = WithoutId<ClientMessage>;
