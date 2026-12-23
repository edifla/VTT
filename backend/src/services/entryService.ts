import type { EntryResponse } from '@vtt/shared';
import { findParticipant, listParticipants } from '../data/participantData.js';
import type { Login } from '../types/Login.js';
import type { LoginAttempt } from '../types/LoginAttempt.js';
import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { World } from '../types/World.js';
import { AttemptLimiter } from './attemptLimiter.js';
import { isPasswordCorrect } from './passwordService.js';
import type { PresenceService } from './presenceService.js';
import { RequestError } from './RequestError.js';
import type { SessionService } from './sessionService.js';

export class EntryService {
  private readonly attempts = new AttemptLimiter();
  private readonly world: World;
  private readonly sessions: SessionService;
  private readonly presence: PresenceService;

  constructor(world: World, sessions: SessionService, presence: PresenceService) {
    this.world = world;
    this.sessions = sessions;
    this.presence = presence;
  }

  listParticipants(): EntryResponse['participants'] {
    return listParticipants(this.world).map(({ id, name, role, passwordHash }) => ({
      id,
      name,
      role,
      requiresPassword: passwordHash !== null,
      isInUse: this.presence.isConnected(id),
    }));
  }

  async login(attempt: LoginAttempt): Promise<Login> {
    const { id, name, role } = await this.identify(attempt);
    if (this.isInOtherBrowser(id, attempt.currentToken)) throw new RequestError({ code: 'PLAYER_IN_USE' });
    const token = this.sessions.start({ participantId: id, previousToken: attempt.currentToken });
    return { token, participant: { id, name, role } };
  }

  private async identify(attempt: LoginAttempt): Promise<StoredParticipant> {
    const participant = findParticipant(this.world, attempt.participantId);
    if (!participant) throw new RequestError({ code: 'INVALID_CREDENTIALS' });
    if (participant.passwordHash !== null) await this.checkPassword(attempt, participant.passwordHash);
    const current = findParticipant(this.world, participant.id);
    if (current?.passwordHash !== participant.passwordHash) throw new RequestError({ code: 'INVALID_CREDENTIALS' });
    return current;
  }

  private async checkPassword({ participantId, address, password }: LoginAttempt, stored: string): Promise<void> {
    const key = `${participantId} ${address}`;
    this.attempts.register(key);
    if (password === undefined || !(await isPasswordCorrect(password, stored))) {
      throw new RequestError({ code: 'INVALID_CREDENTIALS' });
    }
    this.attempts.clear(key);
  }

  private isInOtherBrowser(participantId: string, currentToken: string | undefined): boolean {
    return this.presence.isConnected(participantId) && this.sessions.find(currentToken)?.id !== participantId;
  }
}
