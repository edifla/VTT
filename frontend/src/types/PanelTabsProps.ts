import type { Panel } from './Panel';
import type { PanelTab } from './PanelTab';

export type PanelTabsProps = {
  panel: Panel;
  titles: Record<PanelTab, string>;
};
