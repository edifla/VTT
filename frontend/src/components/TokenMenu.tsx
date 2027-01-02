import { useRef } from 'react';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import { useEscape } from '../hooks/useEscape';
import { useMenuKeys } from '../hooks/useMenuKeys';
import { useOutsidePress } from '../hooks/useOutsidePress';
import type { TokenMenuProps } from '../types/TokenMenuProps';
import { IconButton } from './IconButton';
import { OwnerOptionItem } from './OwnerOptionItem';

const TITLE_ID = 'token-menu-title';
const GROUP_ID = 'token-menu-owner';
const PLACE = 'pointer-events-none absolute inset-2 z-30 grid content-start';
const BOX = 'pointer-events-auto col-start-2 row-start-2 flex max-h-[calc(100dvh-1rem)] flex-col rounded-sm border border-divider bg-panel shadow-lg shadow-black/50';

export function TokenMenu({ token, place: { x, y }, options, isLocked, onAssign, onClose, onDismiss }: TokenMenuProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const menuRef = useMenuKeys(onClose);
  useEscape(onClose);
  useOutsidePress(boxRef, onDismiss);
  const tracks = { gridTemplateColumns: `minmax(0, ${x}px) 15rem`, gridTemplateRows: `minmax(0, ${y}px) auto` };
  return (
    <div className={PLACE} style={tracks}>
      <div ref={boxRef} className={BOX}>
        <div className="flex items-center gap-2 rounded-t-sm border-b border-divider bg-window-title pl-4">
          <h2 id={TITLE_ID} title={token.name} className="grow truncate text-lg font-bold">{token.name}</h2>
          <IconButton label="Fechar" labelSide="right" icon={<XIcon weight="bold" aria-hidden="true" />} isFlat onClick={onClose} />
        </div>
        <div ref={menuRef} role="menu" aria-labelledby={TITLE_ID} className="min-h-0 overflow-y-auto py-2 scrollbar-panel">
          <div role="group" aria-labelledby={GROUP_ID}>
            <p id={GROUP_ID} className="px-4 py-1 text-base text-muted">Quem controla</p>
            {options.map((option) => (
              <OwnerOptionItem key={option.id ?? 'gm'} option={option} isChecked={option.id === token.ownerId} isLocked={isLocked} onChoose={(ownerId) => { onAssign(token, ownerId); }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
