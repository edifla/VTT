import type { MapActions } from './MapActions';
import type { MapInput } from './MapInput';

export type MapCanvasProps = MapActions & {
  input: MapInput;
};
