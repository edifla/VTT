import type { PanelTab } from './PanelTab';

export type Panel = {
  tabs: readonly PanelTab[];
  openTab: PanelTab | null;
  toggleTab: (tab: PanelTab) => void;
  toggle: () => void;
};
