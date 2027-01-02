import type { ParticipantColor } from '@vtt/shared';
import type { ColorMarkerProps } from '../types/ColorMarkerProps';

const COLOR_CLASSES: Record<ParticipantColor, string> = {
  amber: 'text-participant-amber',
  coral: 'text-participant-coral',
  blue: 'text-participant-blue',
  green: 'text-participant-green',
  violet: 'text-participant-violet',
  pink: 'text-participant-pink',
  teal: 'text-participant-teal',
  silver: 'text-participant-silver',
};

export function ColorMarker({ color, isHollow = false }: ColorMarkerProps) {
  return <span aria-hidden="true" className={`size-3 shrink-0 rounded-xs border-2 border-current ${isHollow ? '' : 'bg-current'} ${COLOR_CLASSES[color]}`} />;
}
