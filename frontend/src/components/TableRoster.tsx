import { UserGearIcon } from '@phosphor-icons/react/dist/csr/UserGear';
import { useScrollFocus } from '../hooks/useScrollFocus';
import { ROSTER_BUTTON_ID } from '../services/playersButtons';
import type { TableRosterProps } from '../types/TableRosterProps';
import { IconButton } from './IconButton';
import { RosterItem } from './RosterItem';

const TITLE_ID = 'roster-title';
const BOX = 'absolute bottom-3 left-3 z-10 flex max-h-2/5 w-49 flex-col rounded-sm border border-divider bg-panel shadow-lg shadow-black/50';
const LIST = 'min-h-0 overflow-y-auto px-3 pb-2 scrollbar-panel focus-visible:outline-3 focus-visible:outline-chalk';

export function TableRoster({ participants, isLost, onManage }: TableRosterProps) {
  const listRef = useScrollFocus<HTMLUListElement>();
  return (
    <section aria-labelledby={TITLE_ID} className={BOX}>
      <div className="flex min-h-11 shrink-0 items-center pl-3">
        <h2 id={TITLE_ID} className="grow font-title text-xl font-bold">Na mesa</h2>
        {onManage && (
          <IconButton
            id={ROSTER_BUTTON_ID}
            label="Gerenciar jogadores"
            labelSide="right"
            icon={<UserGearIcon weight="fill" aria-hidden="true" />}
            isFlat
            onClick={() => { onManage(ROSTER_BUTTON_ID); }}
          />
        )}
      </div>
      <ul ref={listRef} aria-labelledby={TITLE_ID} className={LIST}>
        {participants.map((participant) => <RosterItem key={participant.name} participant={participant} isLost={isLost} />)}
      </ul>
    </section>
  );
}
