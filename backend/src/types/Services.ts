import type { EntryService } from '../services/entryService.js';
import type { PresenceService } from '../services/presenceService.js';
import type { SessionService } from '../services/sessionService.js';
import type { SetupService } from '../services/setupService.js';

export type Services = {
  entry: EntryService;
  presence: PresenceService;
  sessions: SessionService;
  setup: SetupService;
};
