import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { GearSixIcon } from '@phosphor-icons/react/dist/csr/GearSix';
import { SETTINGS_TAB_ID } from '../services/playersButtons';
import type { PanelTabsProps } from '../types/PanelTabsProps';
import { IconButton } from './IconButton';

export function PanelTabs({ panel: { isOpen, toggle } }: PanelTabsProps) {
  const caret = isOpen ? <CaretRightIcon weight="bold" aria-hidden="true" /> : <CaretLeftIcon weight="bold" aria-hidden="true" />;
  return (
    <div role="group" aria-label="Abas do painel" className={`absolute top-3 z-10 grid gap-2 ${isOpen ? 'right-83' : 'right-3'}`}>
      <IconButton
        id={SETTINGS_TAB_ID}
        label="Ajustes"
        labelSide="left"
        icon={<GearSixIcon weight="fill" aria-hidden="true" />}
        isExpanded={isOpen}
        isHighlighted={isOpen}
        onClick={toggle}
      />
      <div className="mt-2">
        <IconButton label={isOpen ? 'Recolher o painel' : 'Abrir o painel'} labelSide="left" icon={caret} isExpanded={isOpen} onClick={toggle} />
      </div>
    </div>
  );
}
