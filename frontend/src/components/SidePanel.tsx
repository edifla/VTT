import type { SidePanelProps } from '../types/SidePanelProps';
import { PanelTabs } from './PanelTabs';

const TITLES = { table: 'Mesa', settings: 'Ajustes' };
const TITLE_ID = 'panel-title';

export function SidePanel({ panel, contents }: SidePanelProps) {
  const { openTab } = panel;
  return (
    <>
      <PanelTabs panel={panel} titles={TITLES} />
      {openTab !== null && (
        <section aria-labelledby={TITLE_ID} className="absolute inset-y-0 right-0 z-10 flex w-80 flex-col border-l border-divider bg-panel">
          <h2 id={TITLE_ID} className="border-b border-divider bg-panel-edge px-4 py-3 font-title text-2xl font-bold">{TITLES[openTab]}</h2>
          <div key={openTab} className="flex min-h-0 grow flex-col gap-10 overflow-y-auto p-4 scrollbar-panel">{contents[openTab]}</div>
        </section>
      )}
    </>
  );
}
