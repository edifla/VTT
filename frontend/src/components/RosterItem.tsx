import type { RosterItemProps } from '../types/RosterItemProps';
import { ColorMarker } from './ColorMarker';

const ME = 'você';
const AWAY = 'fora';

export function RosterItem({ participant: { name, color, isConnected, isMe }, isLost }: RosterItemProps) {
  const isAway = isMe ? isLost : !isConnected;
  const note = isMe ? ME : AWAY;
  return (
    <li className="flex items-center gap-2 py-0.5">
      <ColorMarker color={color} isHollow={isAway} />
      <span title={name} className={`min-w-0 grow truncate ${isAway ? 'text-muted' : ''}`}>{name}</span>
      {(isMe || isAway) && <span className="shrink-0 text-base text-muted">{note}</span>}
    </li>
  );
}
