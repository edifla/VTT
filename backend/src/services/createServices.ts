import type { Services } from '../types/Services.js';
import type { World } from '../types/World.js';
import { EntryService } from './entryService.js';
import { PresenceService } from './presenceService.js';
import { SessionService } from './sessionService.js';
import { SetupService } from './setupService.js';

export function createServices(world: World): Services {
  const sessions = new SessionService(world);
  const presence = new PresenceService();
  return {
    sessions,
    presence,
    setup: new SetupService(world, sessions),
    entry: new EntryService(world, sessions, presence),
  };
}
