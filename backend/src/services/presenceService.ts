import type { GmServerMessage } from '@vtt/shared';
import { listParticipants } from '../data/participantData.js';
import type { TableConnection } from '../types/TableConnection.js';
import type { World } from '../types/World.js';
import type { SessionService } from './sessionService.js';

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
    if (isArrival) this.tellGm();
    else if (connection.isGm) connection.send(this.describe());
  }

  disconnect(connection: TableConnection): void {
    const wasConnected = this.connections.delete(connection);
    if (wasConnected && !this.isConnected(connection.participantId)) this.tellGm();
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

  private tellGm(): void {
    const message = this.describe();
    for (const connection of this.connections) {
      if (connection.isGm) connection.send(message);
    }
  }

  private describe(): GmServerMessage {
    const participants = listParticipants(this.world);
    return {
      type: 'presence.updated',
      participants: participants.map(({ id, name }) => ({ id, name, isConnected: this.isConnected(id) })),
    };
  }
}
