import { FireIcon } from '@phosphor-icons/react/dist/csr/Fire';
import { describeLight } from '../services/tableMessages';
import type { LightItemProps } from '../types/LightItemProps';
import { Switch } from './Switch';

export function LightItem({ light, metersPerSquare, isLocked, onToggle }: LightItemProps) {
  const descriptionId = `light-${light.id}`;
  return (
    <li className="flex items-center gap-3 py-1 pr-2 pl-4">
      <FireIcon weight="fill" aria-hidden="true" className={`shrink-0 text-2xl ${light.isLit ? 'text-torch' : 'text-muted'}`} />
      <div className="min-w-0 grow leading-tight">
        <h3 title={light.name} className="truncate font-bold">{light.name}</h3>
        <p id={descriptionId} className="text-base text-muted">{describeLight(light, metersPerSquare)}</p>
      </div>
      <Switch label={light.name} descriptionId={descriptionId} isOn={light.isLit} isLocked={isLocked} onToggle={() => { onToggle(light); }} />
    </li>
  );
}
