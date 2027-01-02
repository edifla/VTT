import type { PlayerListProps } from '../types/PlayerListProps';
import { PlayerItem } from './PlayerItem';

export function PlayerList({ players, connectedIds, isLocked, actions, onSaved, onRemoved }: PlayerListProps) {
  if (players.length === 0) return <p>Ninguém cadastrado ainda. Cadastre o primeiro jogador para ele poder entrar.</p>;
  return (
    <ul>
      {players.map((player) => (
        <PlayerItem
          key={player.id}
          player={player}
          isConnected={connectedIds && connectedIds.includes(player.id)}
          isLocked={isLocked}
          actions={actions}
          onSaved={onSaved}
          onRemoved={onRemoved}
        />
      ))}
    </ul>
  );
}
