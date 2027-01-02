import { useEffect, useRef, useState } from 'react';
import { describeResult } from '../services/tableMessages';
import type { Table } from '../types/Table';
import type { TableCommand } from '../types/TableCommand';

const RESULT_MS = 6000;
const NO_RESULT = { text: '' };

export function useCommandResult(execute: Table['execute']): [string, (command: TableCommand, success: string) => void] {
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
