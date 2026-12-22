import { z } from 'zod';
import { clientMessageSchema } from './types/ClientMessage.js';
import { idSchema } from './types/Id.js';
import type { ParsedClientMessage } from './types/ParsedClientMessage.js';
import type { ServerMessage } from './types/ServerMessage.js';
import { serverMessageSchema } from './types/ServerMessage.js';

const identifiedSchema = z.object({ commandId: idSchema });

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function parseClientMessage(text: string): ParsedClientMessage {
  const content = parseJson(text);
  const result = clientMessageSchema.safeParse(content);
  if (result.success) return { isValid: true, message: result.data };
  return { isValid: false, commandId: identifiedSchema.safeParse(content).data?.commandId ?? null };
}

export function parseServerMessage(text: string): ServerMessage | null {
  return serverMessageSchema.safeParse(parseJson(text)).data ?? null;
}
