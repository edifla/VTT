import type { CommandService } from '../services/commandService.js';
import type { EntryService } from '../services/entryService.js';
import type { PlayerService } from '../services/playerService.js';
import type { PresenceService } from '../services/presenceService.js';
import type { SessionService } from '../services/sessionService.js';
import type { SetupService } from '../services/setupService.js';
import type { ViewService } from '../services/viewService.js';

export type Services = {
  assetsPath: string;
  commands: CommandService;
  entry: EntryService;
  players: PlayerService;
  presence: PresenceService;
  sessions: SessionService;
  setup: SetupService;
  views: ViewService;
};
