import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import * as shared from '../../src/index.js';

const ID = 'player-1';
const PLAYER = { id: ID, name: 'Ana', color: 'coral', hasPassword: true, isConnected: false };
const ENTRY_PARTICIPANT = { id: ID, name: 'Ana', role: 'player', requiresPassword: true, isInUse: false };
const PRESENCE = { name: 'Ana', color: 'coral', isConnected: true, isMe: false };
const SESSION = { id: ID, name: 'Ana', role: 'player' };

const EXPORTED_SCHEMAS = Object.entries(shared).flatMap(([name, value]) =>
  value instanceof z.ZodType ? [{ name, schema: value }] : [],
);

function findOpenObjects(node: unknown): object[] {
  if (typeof node !== 'object' || node === null) return [];
  const isObject = 'type' in node && node.type === 'object';
  const isClosed = 'additionalProperties' in node && node.additionalProperties === false;
  return [...(isObject && !isClosed ? [node] : []), ...Object.values(node).flatMap(findOpenObjects)];
}

describe('strict schemas', () => {
  it('covers every exported schema', () => {
    const names = Object.keys(shared).filter((name) => name.endsWith('Schema'));

    expect(EXPORTED_SCHEMAS.map(({ name }) => name)).toEqual(names);
  });

  it.each(EXPORTED_SCHEMAS)('refuses unknown fields in every object of $name', ({ schema }) => {
    expect(findOpenObjects(z.toJSONSchema(schema, { io: 'input' }))).toEqual([]);
    expect(findOpenObjects(z.toJSONSchema(schema, { io: 'output' }))).toEqual([]);
  });

  it('refuses to send a password hash in the entry response', () => {
    const response = { needsSetup: false, participants: [ENTRY_PARTICIPANT] };
    const leaking = { ...response, participants: [{ ...ENTRY_PARTICIPANT, passwordHash: 'hash' }] };

    expect(shared.entryResponseSchema.safeParse(response).success).toBe(true);
    expect(shared.entryResponseSchema.safeParse(leaking).success).toBe(false);
  });

  it.each([
    { name: 'player', schema: shared.playerSchema, item: PLAYER },
    { name: 'presence for players', schema: shared.playerPresenceSchema, item: PRESENCE },
    { name: 'presence for the GM', schema: shared.gmPresenceSchema, item: { ...PRESENCE, id: ID } },
    { name: 'session', schema: shared.currentParticipantSchema, item: SESSION },
  ])('refuses to send a password hash in the $name data', ({ schema, item }) => {
    expect(schema.safeParse(item).success).toBe(true);
    expect(schema.safeParse({ ...item, passwordHash: 'hash' }).success).toBe(false);
  });

  it.each([
    { name: 'login', schema: shared.loginRequestSchema, request: { participantId: ID } },
    { name: 'setup', schema: shared.setupRequestSchema, request: { code: 'code', password: 'a'.repeat(8) } },
    { name: 'player creation', schema: shared.createPlayerRequestSchema, request: { name: 'Ana' } },
    { name: 'player update', schema: shared.updatePlayerRequestSchema, request: { name: 'Ana' } },
  ])('does not let a $name request choose the role', ({ schema, request }) => {
    expect(schema.safeParse(request).success).toBe(true);
    expect(schema.safeParse({ ...request, role: 'gm' }).success).toBe(false);
  });
});
