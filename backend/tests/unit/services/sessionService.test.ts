import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionService } from '../../../src/services/sessionService.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

const DAY_MS = 86_400_000;

describe('SessionService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('finds the participant of a session and stores only the hash of the token', () => {
    const world = createMemoryWorld([GM, ANA]);
    const sessions = new SessionService(world);

    const token = sessions.start({ participantId: 'ana', previousToken: undefined });

    expect(sessions.find(token)).toEqual(ANA);
    expect(JSON.stringify(world.sessions.get())).not.toContain(token);
  });

  it.each([undefined, '', 'unknown'])('finds nobody for the token %s', (token) => {
    const sessions = new SessionService(createMemoryWorld([ANA]));
    sessions.start({ participantId: 'ana', previousToken: undefined });

    const found = [sessions.find(token), sessions.renew(token)];

    expect(found).toEqual([undefined, undefined]);
  });

  it('ends 30 days after the last use', () => {
    const sessions = new SessionService(createMemoryWorld([ANA]));
    const token = sessions.start({ participantId: 'ana', previousToken: undefined });
    vi.advanceTimersByTime(29 * DAY_MS);
    sessions.renew(token);
    vi.advanceTimersByTime(30 * DAY_MS - 1);
    const lastMoment = sessions.find(token);

    vi.advanceTimersByTime(1);

    expect(lastMoment).toEqual(ANA);
    expect(sessions.find(token)).toBeUndefined();
  });

  it('keeps a single session for each participant', () => {
    const sessions = new SessionService(createMemoryWorld([GM, ANA]));
    const gm = sessions.start({ participantId: 'gm', previousToken: undefined });
    const first = sessions.start({ participantId: 'ana', previousToken: undefined });

    const second = sessions.start({ participantId: 'ana', previousToken: undefined });

    expect([gm, first, second].map((token) => sessions.find(token)?.id)).toEqual(['gm', undefined, 'ana']);
  });

  it('replaces the session of the same browser', () => {
    const sessions = new SessionService(createMemoryWorld([GM, ANA]));
    const previousToken = sessions.start({ participantId: 'gm', previousToken: undefined });

    sessions.start({ participantId: 'ana', previousToken });

    expect(sessions.find(previousToken)).toBeUndefined();
  });

  it('removes expired sessions from the file', () => {
    const world = createMemoryWorld([GM, ANA]);
    const sessions = new SessionService(world);
    sessions.start({ participantId: 'gm', previousToken: undefined });
    vi.advanceTimersByTime(30 * DAY_MS);

    sessions.start({ participantId: 'ana', previousToken: undefined });

    expect(world.sessions.get().sessions.map(({ participantId }) => participantId)).toEqual(['ana']);
  });
});
