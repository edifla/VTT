import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { GearSixIcon } from '@phosphor-icons/react/dist/csr/GearSix';
import { UserCircleIcon } from '@phosphor-icons/react/dist/csr/UserCircle';
import type { PanelTabsProps } from '../types/PanelTabsProps';
import { IconButton } from './IconButton';

export function PanelTabs({ panel: { openTab, toggleTab, toggle } }: PanelTabsProps) {
  const isOpen = openTab !== null;
  const caret = isOpen ? <CaretRightIcon weight="bold" aria-hidden="true" /> : <CaretLeftIcon weight="bold" aria-hidden="true" />;
  return (
    <div role="group" aria-label="Abas do painel" className={`absolute top-3 z-10 grid gap-2 ${isOpen ? 'right-83' : 'right-3'}`}>
      <IconButton
        label="Mesa"
        labelSide="left"
        icon={<UserCircleIcon weight="fill" aria-hidden="true" />}
        isExpanded={openTab === 'table'}
        isHighlighted={openTab === 'table'}
        onClick={() => { toggleTab('table'); }}
      />
      <IconButton
        label="Ajustes"
        labelSide="left"
        icon={<GearSixIcon weight="fill" aria-hidden="true" />}
        isExpanded={openTab === 'settings'}
        isHighlighted={openTab === 'settings'}
        onClick={() => { toggleTab('settings'); }}
      />
      <div className="mt-2">
        <IconButton label={isOpen ? 'Recolher o painel' : 'Abrir o painel'} labelSide="left" icon={caret} isExpanded={isOpen} onClick={toggle} />
      </div>
    </div>
  );
}
