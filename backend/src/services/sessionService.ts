import { createHash, randomBytes } from 'node:crypto';
import { findParticipant } from '../data/participantData.js';
import { flushSessions, listSessions, saveSessions } from '../data/sessionData.js';
import type { SessionStart } from '../types/SessionStart.js';
import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { StoredSession } from '../types/StoredSession.js';
import type { World } from '../types/World.js';

const TOKEN_BYTES = 32;
const MS_PER_SECOND = 1000;

export const SESSION_SECONDS = 2_592_000;

function hashToken(token: string | undefined): string {
  return createHash('sha256').update(token ?? '').digest('hex');
}

function getExpiration(): string {
  return new Date(Date.now() + SESSION_SECONDS * MS_PER_SECOND).toISOString();
}

function isValid({ expiresAt }: StoredSession): boolean {
  return Date.parse(expiresAt) > Date.now();
}

export class SessionService {
  private readonly world: World;
  private readonly endListeners: (() => void)[] = [];

  constructor(world: World) {
    this.world = world;
  }

  onEnd(listener: () => void): void {
    this.endListeners.push(listener);
  }

  start({ participantId, previousToken }: SessionStart): string {
    const token = randomBytes(TOKEN_BYTES).toString('base64url');
    const others = this.listOthers(previousToken).filter((session) => session.participantId !== participantId);
    this.replaceAll([...others, { tokenHash: hashToken(token), participantId, expiresAt: getExpiration() }]);
    return token;
  }

  find(token: string | undefined): StoredParticipant | undefined {
    const session = this.findSession(token);
    return session && findParticipant(this.world, session.participantId);
  }

  renew(token: string | undefined): StoredParticipant | undefined {
    const session = this.findSession(token);
    if (!session) return undefined;
    saveSessions(this.world, [...this.listOthers(token), { ...session, expiresAt: getExpiration() }]);
    return findParticipant(this.world, session.participantId);
  }

  end(token: string | undefined): void {
    this.replaceAll(this.listOthers(token));
  }

  endAll(participantId: string): void {
    this.replaceAll(listSessions(this.world).filter((session) => session.participantId !== participantId));
  }

  async endAllOnDisk(participantId: string): Promise<void> {
    this.endAll(participantId);
    await flushSessions(this.world);
  }

  private replaceAll(sessions: StoredSession[]): void {
    saveSessions(this.world, sessions);
    this.endListeners.forEach((listener) => { listener(); });
  }

  private findSession(token: string | undefined): StoredSession | undefined {
    const tokenHash = hashToken(token);
    return listSessions(this.world).find((session) => session.tokenHash === tokenHash && isValid(session));
  }

  private listOthers(token: string | undefined): StoredSession[] {
    const tokenHash = hashToken(token);
    return listSessions(this.world).filter((session) => session.tokenHash !== tokenHash && isValid(session));
  }
}
