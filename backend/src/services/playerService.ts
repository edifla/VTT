import { randomUUID } from 'node:crypto';
import type { CreatePlayerRequest, Player, UpdatePlayerRequest } from '@vtt/shared';
import { chooseColor } from '../data/participantColor.js';
import {
  addParticipant, findParticipant, isNameTaken, listParticipants, removeParticipant, replaceParticipant,
} from '../data/participantData.js';
import type { PlayerServiceDependencies } from '../types/PlayerServiceDependencies.js';
import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { World } from '../types/World.js';
import { hashPassword } from './passwordService.js';
import type { PresenceService } from './presenceService.js';
import { RequestError } from './RequestError.js';
import type { SessionService } from './sessionService.js';
import type { ViewService } from './viewService.js';

export class PlayerService {
  private readonly world: World;
  private readonly sessions: SessionService;
  private readonly presence: PresenceService;
  private readonly views: ViewService;

  constructor({ world, sessions, presence, views }: PlayerServiceDependencies) {
    this.world = world;
    this.sessions = sessions;
    this.presence = presence;
    this.views = views;
  }

  list(): Player[] {
    return listParticipants(this.world).filter(({ role }) => role === 'player').map((player) => this.describe(player));
  }

  async create({ name, password }: CreatePlayerRequest): Promise<Player> {
    this.requireFreeName(name);
    const passwordHash = password === undefined ? null : await hashPassword(password);
    this.requireFreeName(name);
    const color = chooseColor('player', listParticipants(this.world));
    const player: StoredParticipant = { id: randomUUID(), name, role: 'player', color, passwordHash };
    addParticipant(this.world, player);
    this.presence.tellEveryone();
    return this.describe(player);
  }

  async update(id: string, { name, password }: UpdatePlayerRequest): Promise<Player> {
    this.requireChangeable(id, name);
    const passwordHash = typeof password === 'string' ? await hashPassword(password) : password;
    const { passwordHash: previousHash } = this.requireChangeable(id, name);
    const isPasswordChanged = passwordHash !== undefined && passwordHash !== previousHash;
    if (isPasswordChanged) await this.sessions.endAllOnDisk(id);
    const current = this.requireChangeable(id, name);
    const changed = { ...current, name: name ?? current.name, ...(isPasswordChanged && { passwordHash }) };
    if (isPasswordChanged) this.sessions.endAll(id);
    replaceParticipant(this.world, changed);
    if (changed.name !== current.name) this.presence.tellEveryone();
    return this.describe(changed);
  }

  remove(id: string): void {
    this.requirePlayer(id);
    this.sessions.endAll(id);
    removeParticipant(this.world, id);
    this.presence.tellEveryone();
    this.views.refresh();
  }

  private requirePlayer(id: string): StoredParticipant {
    const participant = findParticipant(this.world, id);
    if (participant?.role !== 'player') throw new RequestError({ code: 'PLAYER_NOT_FOUND' });
    return participant;
  }

  private requireChangeable(id: string, name: string | undefined): StoredParticipant {
    const player = this.requirePlayer(id);
    if (name !== undefined) this.requireFreeName(name, id);
    return player;
  }

  private requireFreeName(name: string, ownerId?: string): void {
    if (isNameTaken(this.world, name, ownerId)) throw new RequestError({ code: 'NAME_TAKEN' });
  }

  private describe({ id, name, color, passwordHash }: StoredParticipant): Player {
    return { id, name, color, hasPassword: passwordHash !== null, isConnected: this.presence.isConnected(id) };
  }
}
