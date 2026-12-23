import type { Point } from '@vtt/geometry';
import type { DropMarker } from './DropMarker';
import type { VisibleToken } from './VisibleToken';

export type MapGesture =
  | { type: 'token'; token: VisibleToken; marker: DropMarker | null }
  | { type: 'camera'; last: Point };
