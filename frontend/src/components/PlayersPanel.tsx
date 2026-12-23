import { useRef, useState } from 'react';
import { usePlayers } from '../hooks/usePlayers';
import { toCreateRequest } from '../services/playerRequests';
import type { PlayerFormValues } from '../types/PlayerFormValues';
import type { PlayersPanelProps } from '../types/PlayersPanelProps';
import { Failure } from './Failure';
import { PlayerForm } from './PlayerForm';
import { PlayerList } from './PlayerList';

export function PlayersPanel({ connectedIds, onSessionOver }: PlayersPanelProps) {
  const { state, reload, add, change, remove } = usePlayers(onSessionOver);
  const [announcement, setAnnouncement] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  async function create(values: PlayerFormValues): Promise<void> {
    await add(toCreateRequest(values));
    setAnnouncement(`Jogador cadastrado: ${values.name.trim()}.`);
  }
  function handleSaved(name: string): void {
    setAnnouncement(`Cadastro salvo: ${name}.`);
  }
  function handleRemoved(name: string): void {
    setAnnouncement(`Jogador removido: ${name}.`);
    headingRef.current?.focus();
  }
  return (
    <div className="grid items-start gap-10 md:grid-cols-2">
      <section aria-labelledby="players" className="grid gap-4">
        <h2 id="players" ref={headingRef} tabIndex={-1} className="text-3xl font-bold">Jogadores</h2>
        <p role="status" className="text-mist">{announcement}</p>
        {state.status === 'failed' && <Failure message={state.message} onRetry={reload} />}
        {state.status === 'ready' && <PlayerList players={state.players} connectedIds={connectedIds} actions={{ change, remove }} onSaved={handleSaved} onRemoved={handleRemoved} />}
      </section>
      <section aria-labelledby="new-player" className="grid gap-4">
        <h2 id="new-player" className="text-3xl font-bold">Novo jogador</h2>
        <PlayerForm onSubmit={create} />
      </section>
    </div>
  );
}
