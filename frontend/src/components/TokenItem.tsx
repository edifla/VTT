import { describePosition } from '../services/tableMessages';
import { getTokenButtonId } from '../services/tokenButton';
import type { TokenItemProps } from '../types/TokenItemProps';
import { TokenOwner } from './TokenOwner';

export function TokenItem({ token, players, controls }: TokenItemProps) {
  const isSelected = controls.selectedId === token.id;
  const description = (
    <>
      <span className="block font-bold wrap-break-word">{token.name}</span>
      <span className={isSelected ? '' : 'text-mist'}>{describePosition(token.position)}</span>
    </>
  );
  if (!players && !token.isMine) return <li className="px-3 py-2">{description}</li>;
  return (
    <li className="grid gap-2">
      <button
        type="button"
        id={getTokenButtonId(token.id)}
        aria-pressed={isSelected}
        onClick={() => { controls.select(token.id); }}
        onKeyDown={controls.handleKeyDown}
        className={`min-h-11 cursor-pointer rounded-sm border px-3 py-2 text-left ${isSelected ? 'border-torch bg-torch text-dark' : 'border-line hover:bg-lit'}`}
      >
        {description}
      </button>
      {players && <TokenOwner token={token} players={players} onChange={(ownerId) => { controls.assign(token, ownerId); }} />}
    </li>
  );
}
