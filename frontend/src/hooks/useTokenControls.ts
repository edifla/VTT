import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { describePosition, describeResult } from '../services/tableMessages';
import type { GridPosition } from '@vtt/geometry';
import type { Light } from '@vtt/shared';
import { getTokenButtonId } from '../services/tokenButton';
import type { Table } from '../types/Table';
import type { TableCommand } from '../types/TableCommand';
import type { TokenControls } from '../types/TokenControls';
import type { VisibleToken } from '../types/VisibleToken';

const RESULT_MS = 6000;
const NO_RESULT = { text: '' };

const STEPS: Partial<Record<string, { column: number; row: number }>> = {
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
};

function useCommandResult(execute: Table['execute']): [string, (command: TableCommand, success: string) => void] {
  const [result, setResult] = useState(NO_RESULT);
  const isWaiting = useRef(false);
  useEffect(() => {
    const timer = setTimeout(() => { setResult(NO_RESULT); }, RESULT_MS);
    return () => { clearTimeout(timer); };
  }, [result]);
  async function run(command: TableCommand, success: string): Promise<void> {
    if (isWaiting.current) return;
    isWaiting.current = true;
    setResult(NO_RESULT);
    setResult({ text: describeResult(await execute(command), success) });
    isWaiting.current = false;
  }
  return [result.text, (command, success) => void run(command, success)];
}

export function useTokenControls({ getView, execute }: Table): TokenControls {
  const [selectedId, select] = useState<string | null>(null);
  const [announcement, run] = useCommandResult(execute);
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
    document.getElementById(getTokenButtonId(tokenId))?.focus();
  }
  function handleKeyDown(event: KeyboardEvent): void {
    const step = STEPS[event.key];
    const token = getView()?.tokens.find(({ id }) => id === selectedId);
    if (!step || !token) return;
    event.preventDefault();
    move(token.id, { column: token.position.column + step.column, row: token.position.row + step.row });
  }
  return { selectedId, announcement, select, selectOnMap, move, assign, toggleLight, handleKeyDown };
}
