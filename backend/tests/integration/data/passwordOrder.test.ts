import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { saveWorld } from '../../../src/data/worldData.js';
import { createServices } from '../../../src/services/createServices.js';
import { ANA, GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

const inFolder = useTemporaryFolder();

function readSaved(file: string): string {
  return readFileSync(inFolder('default', file), 'utf8');
}

it('has the end of the sessions on disk before it stores the new password', async () => {
  const world = await openTestWorld(inFolder());
  const { players, sessions } = createServices(world);
  world.participants.set({ schemaVersion: 1, participants: [GM, ANA] });
  sessions.start({ participantId: 'ana', previousToken: undefined });
  await saveWorld(world);
  const savedBefore = readSaved('sessions.json');
  const savedSessions: string[] = [];
  vi.spyOn(world.participants, 'set').mockImplementation(() => { savedSessions.push(readSaved('sessions.json')); });

  await players.update('ana', { password: 'tocha' });
  await saveWorld(world);

  expect(savedBefore).toContain('ana');
  expect(savedSessions).toEqual([expect.not.stringContaining('ana')]);
});
