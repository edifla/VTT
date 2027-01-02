import { useState } from 'react';
import { isPanelInitiallyOpen, rememberPanel } from '../services/panelPreference';
import type { Panel } from '../types/Panel';
import type { PanelTab } from '../types/PanelTab';

const GM_TABS: readonly PanelTab[] = ['table', 'settings'];
const PLAYER_TABS: readonly PanelTab[] = ['settings'];

export function usePanel(isGm: boolean): Panel {
  const [tab, setTab] = useState<PanelTab>(isGm ? 'table' : 'settings');
  const [isOpen, setIsOpen] = useState(isPanelInitiallyOpen);
  function show(nextTab: PanelTab, willBeOpen: boolean): void {
    setTab(nextTab);
    setIsOpen(willBeOpen);
    rememberPanel(willBeOpen);
  }
  return {
    tabs: isGm ? GM_TABS : PLAYER_TABS,
    openTab: isOpen ? tab : null,
    toggleTab(clicked) { show(clicked, !isOpen || clicked !== tab); },
    toggle() { show(tab, !isOpen); },
  };
}
