import type { LightsPanelProps } from '../types/LightsPanelProps';
import { LightItem } from './LightItem';

const TITLE_ID = 'lights-title';
const BOX = 'absolute top-3 left-17 z-10 flex max-h-[calc(100dvh-1.5rem)] w-68 flex-col rounded-sm border border-divider bg-panel shadow-lg shadow-black/50';

export function LightsPanel({ lights, metersPerSquare, isLocked, onToggle }: LightsPanelProps) {
  return (
    <section aria-labelledby={TITLE_ID} className={BOX}>
      <h2 id={TITLE_ID} className="border-b border-divider bg-panel-edge px-4 py-2 font-title text-xl font-bold">Luzes</h2>
      {lights.length === 0 && <p className="px-4 py-3 text-muted">Esta cena não tem luzes.</p>}
      <ul className="min-h-0 overflow-y-auto py-1 scrollbar-panel">
        {lights.map((light) => (
          <LightItem key={light.id} light={light} metersPerSquare={metersPerSquare} isLocked={isLocked} onToggle={onToggle} />
        ))}
      </ul>
    </section>
  );
}
