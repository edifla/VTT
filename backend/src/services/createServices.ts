import type { Services } from '../types/Services.js';
import type { World } from '../types/World.js';
import { EntryService } from './entryService.js';
import { PlayerService } from './playerService.js';
import { PresenceService } from './presenceService.js';
import { SessionService } from './sessionService.js';
import { SetupService } from './setupService.js';

export function createServices(world: World): Services {
  const sessions = new SessionService(world);
  const presence = new PresenceService(world, sessions);
  return {
    sessions,
    presence,
    setup: new SetupService(world, sessions),
    players: new PlayerService(world, sessions, presence),
    entry: new EntryService(world, sessions, presence),
  };
}
