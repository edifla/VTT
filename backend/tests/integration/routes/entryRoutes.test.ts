import { describe, expect, it } from 'vitest';
import { createConnection } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createTestApp } from '../../support/testApp.js';

describe('GET /api/entry', () => {
  it('asks for the first setup while there is no GM', async () => {
    const { app } = await createTestApp(createMemoryWorld());

    const response = await app.inject('/api/entry');

    expect(response.json()).toEqual({ needsSetup: true, participants: [] });
  });

  it('lists who can enter, without the password hashes', async () => {
    const { app, services } = await createTestApp(createMemoryWorld([GM, ANA]));
    services.presence.connect(createConnection('ana'));

    const response = await app.inject('/api/entry');

    expect(response.json()).toEqual({
      needsSetup: false,
      participants: [
        { id: 'gm', name: 'Mestre', role: 'gm', requiresPassword: true, isInUse: false },
        { id: 'ana', name: 'Ana', role: 'player', requiresPassword: false, isInUse: true },
      ],
    });
  });
});
