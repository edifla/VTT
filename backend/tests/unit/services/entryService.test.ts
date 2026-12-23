import { describe, expect, it } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { hashPassword } from '../../../src/services/passwordService.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA } from '../../support/participants.js';

const RIGHT = { participantId: 'ana', password: 'tocha', address: '10.0.0.1', currentToken: undefined };
const MISTAKES = Array.from({ length: 4 }, () => ({ ...RIGHT, password: 'errada' }));

describe('EntryService', () => {
  it('forgets the mistakes after the right password', async () => {
    const { entry } = createServices(createMemoryWorld([{ ...ANA, passwordHash: await hashPassword('tocha') }]));
    await Promise.allSettled(MISTAKES.map((attempt) => entry.login(attempt)));
    await entry.login(RIGHT);
    await Promise.allSettled(MISTAKES.map((attempt) => entry.login(attempt)));

    const login = entry.login(RIGHT);

    await expect(login).resolves.toMatchObject({ participant: { id: 'ana' } });
  });
});
