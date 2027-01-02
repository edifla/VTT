import type { LightPanelProps } from '../types/LightPanelProps';
import { Button } from './Button';

export function LightPanel({ lights, onToggle }: LightPanelProps) {
  return (
    <section aria-labelledby="lights" className="grid gap-4">
      <h2 id="lights" className="font-title text-2xl font-bold">Luzes</h2>
      <ul className="grid gap-4">
        {lights.map((light) => {
          const action = light.isLit ? 'Apagar' : 'Acender';
          return (
            <li key={light.id} className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 grow">
                <h3 className="text-xl font-bold wrap-break-word">{light.name}</h3>
                <p className={light.isLit ? 'text-torch' : 'text-mist'}>{light.isLit ? 'Acesa' : 'Apagada'}</p>
              </div>
              <Button tone="quiet" label={`${action} ${light.name}`} onClick={() => { onToggle(light); }}>{action}</Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
