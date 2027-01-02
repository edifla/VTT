import type { ReactNode } from 'react';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { GearSixIcon } from '@phosphor-icons/react/dist/csr/GearSix';
import { UserCircleIcon } from '@phosphor-icons/react/dist/csr/UserCircle';
import type { PanelTab } from '../types/PanelTab';
import type { PanelTabsProps } from '../types/PanelTabsProps';
import { IconButton } from './IconButton';

const ICONS: Record<PanelTab, ReactNode> = {
  table: <UserCircleIcon weight="fill" aria-hidden="true" />,
  settings: <GearSixIcon weight="fill" aria-hidden="true" />,
};

export function PanelTabs({ panel: { tabs, openTab, toggleTab, toggle }, titles }: PanelTabsProps) {
  const isOpen = openTab !== null;
  const caret = isOpen ? <CaretRightIcon weight="bold" aria-hidden="true" /> : <CaretLeftIcon weight="bold" aria-hidden="true" />;
  return (
    <div role="group" aria-label="Abas do painel" className={`absolute top-3 z-10 grid gap-2 ${isOpen ? 'right-83' : 'right-3'}`}>
      {tabs.map((tab) => (
        <IconButton
          key={tab}
          label={titles[tab]}
          labelSide="left"
          icon={ICONS[tab]}
          isExpanded={openTab === tab}
          isHighlighted={openTab === tab}
          onClick={() => { toggleTab(tab); }}
        />
      ))}
      <div className="mt-2">
        <IconButton label={isOpen ? 'Recolher o painel' : 'Abrir o painel'} labelSide="left" icon={caret} isExpanded={isOpen} onClick={toggle} />
      </div>
    </div>
  );
}
