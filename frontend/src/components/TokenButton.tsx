import type { KeyboardEvent } from 'react';
import { describePosition } from '../services/tableMessages';
import { getTokenButtonId } from '../services/tokenButton';
import type { TokenButtonProps } from '../types/TokenButtonProps';

function isMenuKey({ key, shiftKey }: KeyboardEvent): boolean {
  return key === 'ContextMenu' || (key === 'F10' && shiftKey);
}

function isTab({ key, altKey, ctrlKey, metaKey }: KeyboardEvent): boolean {
  return key === 'Tab' && !altKey && !ctrlKey && !metaKey;
}

export function TokenButton({ token, isSelected, onSelect, onOpenMenu, onReach, onKeyDown }: TokenButtonProps) {
  const { id, name, position } = token;
  function handleKeyDown(event: KeyboardEvent): void {
    if (!isMenuKey(event)) {
      onKeyDown(event);
      return;
    }
    event.preventDefault();
    onOpenMenu(id);
  }
  return (
    <button
      type="button"
      id={getTokenButtonId(id)}
      aria-label={`${name}, ${describePosition(position)}`}
      aria-pressed={isSelected}
      onClick={() => { onSelect(id); }}
      onContextMenu={() => { onOpenMenu(id); }}
      onKeyDown={handleKeyDown}
      onKeyUp={(event) => { if (isTab(event)) onReach(token); }}
      className="absolute inset-0 rounded-full outline-none focus-visible:outline-token"
    />
  );
}
