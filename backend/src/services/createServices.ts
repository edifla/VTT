import type { Services } from '../types/Services.js';
import type { World } from '../types/World.js';
import { CommandService } from './commandService.js';
import { EntryService } from './entryService.js';
import { PlayerService } from './playerService.js';
import { PresenceService } from './presenceService.js';
import { SessionService } from './sessionService.js';
import { SetupService } from './setupService.js';
import { ViewService } from './viewService.js';

export function createServices(world: World): Services {
  const sessions = new SessionService(world);
  const presence = new PresenceService(world, sessions);
  const views = new ViewService(world, presence);
  return {
    assetsPath: world.assetsPath,
    commands: new CommandService(world),
    views,
    sessions,
    presence,
    setup: new SetupService(world, sessions),
    players: new PlayerService({ world, sessions, presence, views }),
    entry: new EntryService(world, sessions, presence),
  };
}
