import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useSubmission } from '../hooks/useSubmission';
import type { EntryFormProps } from '../types/EntryFormProps';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';
import { ParticipantPicker } from './ParticipantPicker';
import { TextField } from './TextField';

export function EntryForm({ participants, onEnter }: EntryFormProps) {
  const [selectedId, setSelectedId] = useState<string>();
  const [password, setPassword] = useState('');
  const { isPending, error, clearError, submit } = useSubmission();
  const selected = participants.find(({ id, isInUse }) => id === selectedId && !isInUse);
  function handleSelect(id: string): void {
    setSelectedId(id);
    setPassword('');
    clearError();
  }
  function handleSubmit(event: SyntheticEvent): void {
    event.preventDefault();
    if (!selected) return;
    void submit(() => onEnter({ participantId: selected.id, ...(selected.requiresPassword && { password }) }));
  }
  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <ParticipantPicker participants={participants} selectedId={selected?.id} onSelect={handleSelect} />
      {selected?.requiresPassword && (
        <TextField label="Senha" type="password" value={password} onChange={setPassword} autoComplete="current-password" isRequired />
      )}
      <ErrorMessage text={error} />
      <div><Button isSubmit isDisabled={!selected} isBusy={isPending}>Entrar na mesa</Button></div>
    </form>
  );
}
