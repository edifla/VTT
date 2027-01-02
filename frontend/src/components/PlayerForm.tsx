import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useSubmission } from '../hooks/useSubmission';
import type { PlayerFormProps } from '../types/PlayerFormProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';
import { PlayerPasswordFields } from './PlayerPasswordFields';
import { TextField } from './TextField';

const LONGEST_NAME = 30;

export function PlayerForm({ player, isLocked, onSubmit, onCancel }: PlayerFormProps) {
  const [name, setName] = useState(player?.name ?? '');
  const [password, setPassword] = useState('');
  const [removesPassword, setRemovesPassword] = useState(false);
  const { isPending, error, submit } = useSubmission();
  async function save(): Promise<void> {
    await onSubmit({ name, password, removesPassword });
    if (player) return;
    setName('');
    setPassword('');
  }
  function handleSubmit(event: SyntheticEvent): void {
    event.preventDefault();
    if (!isLocked) void submit(save);
  }
  return (
    <form onSubmit={handleSubmit} aria-label={player ? `Editar ${player.name}` : 'Cadastrar jogador'} className="grid grid-cols-2 items-end gap-3">
      <TextField label="Nome" value={name} onChange={setName} maxLength={LONGEST_NAME} isRequired />
      <PlayerPasswordFields hasPassword={player?.hasPassword ?? false} password={password} onPasswordChange={setPassword} removesPassword={removesPassword} onRemovalChange={setRemovesPassword} />
      <div className="col-span-2"><ErrorMessage text={error} /></div>
      <div className="col-span-2 flex gap-3">
        <Button isSubmit isBusy={isPending || isLocked}>{player ? 'Salvar' : 'Cadastrar jogador'}</Button>
        {onCancel && <Button tone="quiet" onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  );
}
