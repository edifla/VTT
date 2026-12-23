import type { ServerMessage } from '@vtt/shared';
import type { SentView } from '../types/SentView.js';
import type { TableConnection } from '../types/TableConnection.js';
import type { World } from '../types/World.js';
import type { PresenceService } from './presenceService.js';
import { describeScene, describeView } from './sceneView.js';

export class ViewService {
  private readonly sent = new WeakMap<TableConnection, SentView>();
  private readonly world: World;
  private readonly presence: PresenceService;

  constructor(world: World, presence: PresenceService) {
    this.world = world;
    this.presence = presence;
  }

  welcome(connection: TableConnection): void {
    connection.send({ type: 'scene.loaded', scene: describeScene(this.world) });
    this.update(connection);
  }

  refresh(): void {
    this.presence.listConnections().forEach((connection) => { this.update(connection); });
  }

  private update(connection: TableConnection): void {
    const view = describeView(this.world, connection);
    const content = JSON.stringify(view);
    const last = this.sent.get(connection);
    if (last?.content === content) return;
    const revision = last ? last.revision + 1 : 0;
    this.sent.set(connection, { revision, content });
    connection.send({ type: 'view.updated', revision, ...view } as ServerMessage);
  }
}
