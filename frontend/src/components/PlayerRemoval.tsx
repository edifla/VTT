import { useSubmission } from '../hooks/useSubmission';
import type { PlayerRemovalProps } from '../types/PlayerRemovalProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';

export function PlayerRemoval({ player: { name }, isLocked, onConfirm, onCancel }: PlayerRemovalProps) {
  const { isPending, error, submit } = useSubmission();
  return (
    <div role="group" aria-label={`Remover ${name}`} className="grid gap-3">
      <p>Remover {name}? O acesso acaba na hora, e os tokens continuam no mapa, sob seu controle.</p>
      <ErrorMessage text={error} />
      <div className="flex gap-3">
        <Button tone="danger" isBusy={isPending || isLocked} onClick={() => { if (!isLocked) void submit(onConfirm); }}>Remover jogador</Button>
        <Button tone="quiet" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}
