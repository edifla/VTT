import type { PresenceService } from '../services/presenceService.js';
import type { SessionService } from '../services/sessionService.js';
import type { ViewService } from '../services/viewService.js';
import type { World } from './World.js';

export type PlayerServiceDependencies = {
  world: World;
  sessions: SessionService;
  presence: PresenceService;
  views: ViewService;
};
