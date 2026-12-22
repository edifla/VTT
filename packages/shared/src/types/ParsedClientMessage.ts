import type { ClientMessage } from './ClientMessage.js';

export type ParsedClientMessage =
  | { isValid: true; message: ClientMessage }
  | { isValid: false; commandId: string | null };
