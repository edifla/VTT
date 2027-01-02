import type { PanelTab } from './PanelTab';

export type Panel = {
  openTab: PanelTab | null;
  toggleTab: (tab: PanelTab) => void;
  toggle: () => void;
};
