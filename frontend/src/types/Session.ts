import type { SessionActions } from './SessionActions';
import type { SessionState } from './SessionState';

export type Session = SessionActions & {
  state: SessionState;
};
