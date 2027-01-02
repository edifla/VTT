import type { ReactNode } from 'react';
import type { Panel } from './Panel';
import type { PanelTab } from './PanelTab';

export type SidePanelProps = {
  panel: Panel;
  contents: Record<PanelTab, ReactNode>;
};
