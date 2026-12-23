import type { ClientMessage, RejectionReason } from '@vtt/shared';
import type { Actor } from '../types/Actor.js';
import type { World } from '../types/World.js';
import { toggleLight } from './lightService.js';
import { moveToken } from './movementService.js';
import { assignToken } from './tokenService.js';

export class CommandService {
  private readonly world: World;

  constructor(world: World) {
    this.world = world;
  }

  execute(actor: Actor, message: ClientMessage): RejectionReason | null {
    const { world } = this;
    switch (message.type) {
      case 'token.move':
        return moveToken({ world, actor, message });
      case 'token.assign':
        return assignToken({ world, actor, message });
      case 'light.toggle':
        return toggleLight({ world, actor, message });
    }
  }
}
