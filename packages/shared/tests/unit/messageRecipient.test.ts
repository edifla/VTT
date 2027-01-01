import { describe, expect, expectTypeOf, it } from 'vitest';
import type { GmServerMessage, GmToken, PlayerServerMessage, PlayerToken, ServerMessage } from '../../src/index.js';
import { gmServerMessageSchema, playerServerMessageSchema, serverMessageSchema } from '../../src/index.js';
import { COMMON_MESSAGES, GM_MESSAGES, GM_TOKEN, PLAYER_MESSAGES, PLAYER_PRESENCE, PLAYER_TOKEN } from '../support/examples.js';

describe('messages by recipient', () => {
  it.each([...COMMON_MESSAGES, ...PLAYER_MESSAGES])('lets a player receive $type', (message) => {
    expect(playerServerMessageSchema.parse(message)).toEqual(message);
  });

  it.each([...COMMON_MESSAGES, ...GM_MESSAGES])('lets the GM receive $type', (message) => {
    expect(gmServerMessageSchema.parse(message)).toEqual(message);
  });

  it.each(GM_MESSAGES)('refuses to send $type of the GM to a player', (message) => {
    expect(playerServerMessageSchema.safeParse(message).success).toBe(false);
  });

  it('refuses to send tokens without owner to the GM', () => {
    const message = { type: 'view.updated', revision: 1, tokens: [PLAYER_TOKEN], lights: [] };

    expect(gmServerMessageSchema.safeParse(message).success).toBe(false);
  });

  it.each(['id', 'hasPassword', 'requiresPassword', 'role'])('refuses to send the %s of a participant to a player', (field) => {
    const message = { type: 'presence.updated', participants: [{ ...PLAYER_PRESENCE, [field]: 'value' }] };

    expect(playerServerMessageSchema.safeParse(message).success).toBe(false);
  });

  it('refuses a token without owner that still carries the field', () => {
    const message = { type: 'view.updated', revision: 1, tokens: [{ ...GM_TOKEN, ownerId: null }], lights: [] };

    expect(playerServerMessageSchema.safeParse(message).success).toBe(false);
  });

  it.each([...COMMON_MESSAGES, ...PLAYER_MESSAGES, ...GM_MESSAGES])('lets the browser read $type', (message) => {
    expect(serverMessageSchema.parse(message)).toEqual(message);
  });

  it('does not compile when data of the GM goes to a player', () => {
    expectTypeOf<GmToken>().not.toExtend<PlayerToken>();
    expectTypeOf<Extract<GmServerMessage, { type: 'view.updated' }>>().not.toExtend<PlayerServerMessage>();
    expectTypeOf<Extract<GmServerMessage, { type: 'presence.updated' }>>().not.toExtend<PlayerServerMessage>();
    expectTypeOf<PlayerServerMessage | GmServerMessage>().toExtend<ServerMessage>();
  });
});
