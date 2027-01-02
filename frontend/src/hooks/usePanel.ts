import { useState } from 'react';
import { isPanelInitiallyOpen, rememberPanel } from '../services/panelPreference';
import type { Panel } from '../types/Panel';
import type { PanelTab } from '../types/PanelTab';

export function usePanel(): Panel {
  const [tab, setTab] = useState<PanelTab>('table');
  const [isOpen, setIsOpen] = useState(isPanelInitiallyOpen);
  function show(nextTab: PanelTab, willBeOpen: boolean): void {
    setTab(nextTab);
    setIsOpen(willBeOpen);
    rememberPanel(willBeOpen);
  }
  return {
    openTab: isOpen ? tab : null,
    toggleTab(clicked) { show(clicked, !isOpen || clicked !== tab); },
    toggle() { show(tab, !isOpen); },
  };
}
