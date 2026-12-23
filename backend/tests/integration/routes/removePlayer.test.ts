import { describe, expect, it } from 'vitest';
import { saveWorld } from '../../../src/data/worldData.js';
import { ANA, GM } from '../../support/participants.js';
import { createPlayersApp } from '../../support/playersApp.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

const BIA = { ...ANA, id: 'bia', name: 'Bia' };

describe('DELETE /api/players/:id', () => {
  const inFolder = useTemporaryFolder();

  it('ends the sessions of the player and gives the tokens to the GM, on the same place', async () => {
    const world = await openTestWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [GM, ANA, BIA] });
    const before = world.scene.get().tokens;
    const owners = ['ana', 'bia'];
    world.scene.set({
      ...world.scene.get(), tokens: before.map((token, index) => ({ ...token, ownerId: owners[index] ?? null })),
    });
    const { request, services } = await createPlayersApp(world);
    const tokens = owners.map((participantId) => services.sessions.start({ participantId, previousToken: undefined }));

    const response = await request('DELETE', '/ana');

    expect(response.statusCode).toBe(204);
    expect(tokens.map((token) => services.sessions.find(token)?.id)).toEqual([undefined, 'bia']);
    expect(world.scene.get().tokens).toEqual([before[0], { ...before[1], ownerId: 'bia' }]);
    expect(world.sessions.get().sessions.map(({ participantId }) => participantId)).not.toContain('ana');
    await saveWorld(world);
    const reopened = await openTestWorld(inFolder());
    expect(reopened.participants.get().participants).toEqual([GM, BIA]);
    expect(reopened.scene.get().tokens).toEqual([before[0], { ...before[1], ownerId: 'bia' }]);
  });
});
