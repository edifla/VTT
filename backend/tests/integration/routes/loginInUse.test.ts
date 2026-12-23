import { describe, expect, it } from 'vitest';
import type { StoredParticipant } from '../../../src/types/StoredParticipant.js';
import { createConnection } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA } from '../../support/participants.js';
import { createTestApp, login, readCookie } from '../../support/testApp.js';

const BIA: StoredParticipant = { ...ANA, id: 'bia', name: 'Bia' };

describe('POST /api/session with a player in use', () => {
  it('refuses another browser, and accepts the same browser', async () => {
    const { app, services } = await createTestApp(createMemoryWorld([ANA]));
    const cookies = readCookie(await login(app, { participantId: 'ana' }));
    services.presence.connect(createConnection('ana', cookies.vtt_session));

    const other = await login(app, { participantId: 'ana' });
    const same = await login(app, { participantId: 'ana' }, { cookies });

    expect([other.statusCode, other.json()]).toEqual([409, { code: 'PLAYER_IN_USE' }]);
    expect(same.statusCode).toBe(200);
  });

  it('refuses the session of another player, and keeps both sessions', async () => {
    const { app, services } = await createTestApp(createMemoryWorld([ANA, BIA]));
    const anaCookies = readCookie(await login(app, { participantId: 'ana' }));
    const biaCookies = readCookie(await login(app, { participantId: 'bia' }));
    services.presence.connect(createConnection('ana', anaCookies.vtt_session));

    const response = await login(app, { participantId: 'ana' }, { cookies: biaCookies });

    const ana = await app.inject({ url: '/api/session', cookies: anaCookies });
    const bia = await app.inject({ url: '/api/session', cookies: biaCookies });
    expect([response.statusCode, response.json()]).toEqual([409, { code: 'PLAYER_IN_USE' }]);
    expect([ana.json(), bia.json()]).toEqual([
      { id: 'ana', name: 'Ana', role: 'player' },
      { id: 'bia', name: 'Bia', role: 'player' },
    ]);
  });
});
