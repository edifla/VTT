import type { EntryService } from '../services/entryService.js';
import type { PlayerService } from '../services/playerService.js';
import type { PresenceService } from '../services/presenceService.js';
import type { SessionService } from '../services/sessionService.js';
import type { SetupService } from '../services/setupService.js';

export type Services = {
  entry: EntryService;
  players: PlayerService;
  presence: PresenceService;
  sessions: SessionService;
  setup: SetupService;
};
