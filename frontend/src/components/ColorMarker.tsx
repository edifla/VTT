import type { ParticipantColor } from '@vtt/shared';

const COLOR_CLASSES: Record<ParticipantColor, string> = {
  amber: 'bg-participant-amber',
  coral: 'bg-participant-coral',
  blue: 'bg-participant-blue',
  green: 'bg-participant-green',
  violet: 'bg-participant-violet',
  pink: 'bg-participant-pink',
  teal: 'bg-participant-teal',
  silver: 'bg-participant-silver',
};

export function ColorMarker({ color }: { color: ParticipantColor }) {
  return <span aria-hidden="true" className={`size-3 shrink-0 rounded-xs ${COLOR_CLASSES[color]}`} />;
}
