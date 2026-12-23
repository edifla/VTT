import { useId } from 'react';
import type { TokenOwnerProps } from '../types/TokenOwnerProps';

export function TokenOwner({ token: { name, ownerId }, players, onChange }: TokenOwnerProps) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id}>Quem controla <span className="sr-only">{name}</span></label>
      <select
        id={id}
        value={ownerId ?? ''}
        onChange={(event) => { onChange(event.target.value === '' ? null : event.target.value); }}
        className="min-h-11 min-w-0 grow rounded-sm border border-line bg-dark px-2 text-chalk"
      >
        <option value="">Mestre</option>
        {players.map((player) => <option key={player.id} value={player.id}>{player.name}</option>)}
      </select>
    </div>
  );
}
