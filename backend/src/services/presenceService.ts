export class PresenceService {
  private readonly connections = new Map<string, number>();

  connect(participantId: string): void {
    this.connections.set(participantId, this.count(participantId) + 1);
  }

  disconnect(participantId: string): void {
    const remaining = this.count(participantId) - 1;
    if (remaining > 0) this.connections.set(participantId, remaining);
    else this.connections.delete(participantId);
  }

  isConnected(participantId: string): boolean {
    return this.connections.has(participantId);
  }

  private count(participantId: string): number {
    return this.connections.get(participantId) ?? 0;
  }
}
