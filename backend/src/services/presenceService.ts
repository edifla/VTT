import type { ServerMessage } from '@vtt/shared';
import { listParticipants } from '../data/participantData.js';
import type { Actor } from '../types/Actor.js';
import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { TableConnection } from '../types/TableConnection.js';
import type { World } from '../types/World.js';
import type { SessionService } from './sessionService.js';

function listGmFirst(world: World): StoredParticipant[] {
  const participants = listParticipants(world);
  return [...participants.filter(({ role }) => role === 'gm'), ...participants.filter(({ role }) => role !== 'gm')];
}

export class PresenceService {
  private readonly connections = new Set<TableConnection>();
  private readonly world: World;
  private readonly sessions: SessionService;

  constructor(world: World, sessions: SessionService) {
    this.world = world;
    this.sessions = sessions;
    sessions.onEnd(() => { this.closeEnded(); });
  }

  connect(connection: TableConnection): void {
    const isArrival = !this.isConnected(connection.participantId);
    this.connections.add(connection);
    if (isArrival) this.tellEveryone();
    else connection.send(this.describe(connection));
  }

  disconnect(connection: TableConnection): void {
    const wasConnected = this.connections.delete(connection);
    if (wasConnected && !this.isConnected(connection.participantId)) this.tellEveryone();
  }

  isActive(connection: TableConnection): boolean {
    return this.connections.has(connection);
  }

  listConnections(): TableConnection[] {
    return [...this.connections];
  }

  isConnected(participantId: string): boolean {
    return [...this.connections].some((connection) => connection.participantId === participantId);
  }

  closeEnded(): void {
    for (const connection of this.connections) {
      if (this.sessions.find(connection.token)?.id !== connection.participantId) {
        this.disconnect(connection);
        connection.endSession();
      }
    }
  }

  tellEveryone(): void {
    this.connections.forEach((connection) => { connection.send(this.describe(connection)); });
  }

  private describe({ participantId, isGm }: Actor): ServerMessage {
    const type = 'presence.updated';
    const participants = listGmFirst(this.world).map(({ id, name, color }) => ({
      id, name, color, isConnected: this.isConnected(id), isMe: id === participantId,
    }));
    if (isGm) return { type, participants };
    return { type, participants: participants.map(({ name, color, isConnected, isMe }) => ({ name, color, isConnected, isMe })) };
  }
}
