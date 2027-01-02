import { useState } from 'react';
import { useFocusOnChange } from '../hooks/useFocusOnChange';
import { toUpdateRequest } from '../services/playerRequests';
import type { PlayerFormValues } from '../types/PlayerFormValues';
import type { PlayerItemMode } from '../types/PlayerItemMode';
import type { PlayerItemProps } from '../types/PlayerItemProps';
import { PlayerForm } from './PlayerForm';
import { PlayerRemoval } from './PlayerRemoval';
import { PlayerSummary } from './PlayerSummary';

export function PlayerItem({ player, isConnected, isLocked, actions, onSaved, onRemoved }: PlayerItemProps) {
  const [mode, setMode] = useState<PlayerItemMode>('summary');
  const itemRef = useFocusOnChange<HTMLLIElement>(mode);
  function showSummary(): void {
    setMode('summary');
  }
  async function save(values: PlayerFormValues): Promise<void> {
    await actions.change(player.id, toUpdateRequest(values));
    showSummary();
    onSaved(values.name.trim());
  }
  async function remove(): Promise<void> {
    await actions.remove(player.id);
    onRemoved(player.name);
  }
  return (
    <li ref={itemRef} tabIndex={-1} className="py-1">
      {mode === 'summary' && <PlayerSummary player={player} isConnected={isConnected} onEdit={() => { setMode('edit'); }} onRemove={() => { setMode('removal'); }} />}
      {mode === 'edit' && <PlayerForm player={player} isLocked={isLocked} onSubmit={save} onCancel={showSummary} />}
      {mode === 'removal' && <PlayerRemoval player={player} isLocked={isLocked} onConfirm={remove} onCancel={showSummary} />}
    </li>
  );
}
