import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { GridPosition } from '@vtt/geometry';
import type { Light } from '@vtt/shared';
import { getArrowDirection } from '../canvas/arrowKeys';
import { canMoveToken } from '../canvas/dropTarget';
import { describePosition } from '../services/tableMessages';
import { focusToken } from '../services/tokenButton';
import type { Table } from '../types/Table';
import type { TokenControls } from '../types/TokenControls';
import type { VisibleToken } from '../types/VisibleToken';
import { useCommandResult } from './useCommandResult';

export function useTokenControls({ state, getView, execute }: Table, isGm: boolean): TokenControls {
  const [selectedId, select] = useState<string | null>(null);
  const [announcement, run] = useCommandResult(execute);
  const isAvailable = state.view?.tokens.some((token) => token.id === selectedId && canMoveToken(token, isGm)) ?? false;
  if (selectedId !== null && !isAvailable) select(null);
  function move(tokenId: string, position: GridPosition): void {
    const name = getView()?.tokens.find(({ id }) => id === tokenId)?.name ?? '';
    run({ type: 'token.move', tokenId, position }, `${name}: ${describePosition(position)}.`);
  }
  function assign({ id, name }: VisibleToken, ownerId: string | null): void {
    const success = ownerId ? `${name} foi entregue ao jogador.` : `${name} voltou para o mestre.`;
    run({ type: 'token.assign', tokenId: id, ownerId }, success);
  }
  function toggleLight({ id, name, isLit }: Light): void {
    run({ type: 'light.toggle', lightId: id, isLit: !isLit }, `${name}: luz ${isLit ? 'apagada' : 'acesa'}.`);
  }
  function selectOnMap(tokenId: string): void {
    select(tokenId);
    focusToken(tokenId);
  }
  function handleKeyDown(event: KeyboardEvent): void {
    const step = getArrowDirection(event);
    const token = getView()?.tokens.find(({ id }) => id === selectedId);
    if (!step || !token) return;
    event.preventDefault();
    move(token.id, { column: token.position.column + step.x, row: token.position.row + step.y });
  }
  return { selectedId, announcement, select, selectOnMap, move, assign, toggleLight, handleKeyDown };
}
