import type { ClientMessage } from '@vtt/shared';
import type { Actor } from './Actor.js';
import type { World } from './World.js';

export type Command<Type extends ClientMessage['type']> = {
  world: World;
  actor: Actor;
  message: Extract<ClientMessage, { type: Type }>;
};
