import { useState } from 'react';
import { toCreateRequest } from '../services/playerRequests';
import type { PlayerFormValues } from '../types/PlayerFormValues';
import type { PlayersPanelProps } from '../types/PlayersPanelProps';
import { Failure } from './Failure';
import { PlayerForm } from './PlayerForm';
import { PlayerList } from './PlayerList';

export function PlayersPanel({ registry, connectedIds, isLocked, onRemoved }: PlayersPanelProps) {
  const { state, reload, add, change, remove } = registry;
  const [announcement, setAnnouncement] = useState('');
  async function create(values: PlayerFormValues): Promise<void> {
    await add(toCreateRequest(values));
    setAnnouncement(`Jogador cadastrado: ${values.name.trim()}.`);
  }
  function handleSaved(name: string): void {
    setAnnouncement(`Cadastro salvo: ${name}.`);
  }
  function handleRemoved(name: string): void {
    setAnnouncement(`Jogador removido: ${name}.`);
    onRemoved();
  }
  return (
    <>
      <div className="px-5 py-3">
        {state.status === 'failed' && <Failure message={state.message} onRetry={reload} />}
        {state.status === 'ready' && <PlayerList players={state.players} connectedIds={connectedIds} isLocked={isLocked} actions={{ change, remove }} onSaved={handleSaved} onRemoved={handleRemoved} />}
        <p role="status" className="text-muted">{announcement}</p>
      </div>
      <section aria-labelledby="new-player" className="grid gap-3 border-t border-divider bg-panel-edge px-5 py-4">
        <h3 id="new-player" className="font-title text-xl font-bold">Novo jogador</h3>
        <PlayerForm isLocked={isLocked} onSubmit={create} />
      </section>
    </>
  );
}
