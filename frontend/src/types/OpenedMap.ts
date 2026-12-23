import type { MapInput } from './MapInput';

export type OpenedMap = {
  update: (input: MapInput) => void;
  close: () => void;
};
