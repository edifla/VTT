import type { PlayerSummaryProps } from '../types/PlayerSummaryProps';
import { Button } from './Button';

export function PlayerSummary({ player: { name, hasPassword }, isConnected, onEdit, onRemove }: PlayerSummaryProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="min-w-0 grow">
        <h3 className="text-xl font-bold wrap-break-word">{name}</h3>
        {isConnected !== null && <p className={isConnected ? 'font-bold' : 'text-mist'}>{isConnected ? 'Na mesa' : 'Fora da mesa'}</p>}
        <p className={hasPassword ? 'text-mist' : 'text-torch'}>{hasPassword ? 'Com senha' : 'Sem senha'}</p>
      </div>
      <Button tone="quiet" label={`Editar ${name}`} onClick={onEdit}>Editar</Button>
      <Button tone="quiet" label={`Remover ${name}`} onClick={onRemove}>Remover</Button>
    </div>
  );
}
