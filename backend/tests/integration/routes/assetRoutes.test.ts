import { describe, expect, it } from 'vitest';
import { ANA } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { createTestApp } from '../../support/testApp.js';
import { openTestWorld } from '../../support/testWorld.js';

describe('GET /world-assets', () => {
  const inFolder = useTemporaryFolder();
  const open = async () => {
    const world = await openTestWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [ANA, { ...ANA, id: 'gm', name: 'Mestre', role: 'gm', passwordHash: 'hash' }] });
    const { app, services } = await createTestApp(world);
    const cookies = { vtt_session: services.sessions.start({ participantId: 'ana', previousToken: undefined }) };
    return { app, cookies };
  };

  it('serves the images of the world to a participant, without running scripts in them', async () => {
    const { app, cookies } = await open();

    const response = await app.inject({ url: '/world-assets/map.svg', cookies });

    expect([response.statusCode, response.headers['content-type']]).toEqual([200, 'image/svg+xml']);
    expect(response.headers['content-security-policy']).toContain('sandbox');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('refuses who has not entered', async () => {
    const { app } = await open();

    const response = await app.inject('/world-assets/map.svg');

    expect([response.statusCode, response.json()]).toEqual([401, { code: 'NOT_AUTHENTICATED' }]);
  });

  it.each(['../world.json', '..%2Fworld.json', '%2e%2e/sessions.json', '..%5Cworld.json', ''])(
    'does not serve "%s"',
    async (path) => {
      const { app, cookies } = await open();

      const response = await app.inject({ url: `/world-assets/${path}`, cookies });

      expect(response.statusCode).toBeGreaterThanOrEqual(400);
      expect(response.body).not.toContain('schemaVersion');
    },
  );
});
