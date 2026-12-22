import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const KB_PER_MB = 1024;
const execute = promisify(execFile);

function parseKilobytes(output: string): number {
  const digits = output.replace(/\D/g, '');
  if (digits === '') throw new Error(`Could not read the memory of the process: "${output}"`);
  return Number(digits);
}

async function readWindowsMemory(processId: number): Promise<number> {
  const { stdout } = await execute('tasklist', ['/FI', `PID eq ${processId}`, '/FO', 'CSV', '/NH']);
  return parseKilobytes(stdout.trim().split('","').at(-1) ?? '');
}

async function readUnixMemory(processId: number): Promise<number> {
  const { stdout } = await execute('ps', ['-o', 'rss=', '-p', String(processId)]);
  return parseKilobytes(stdout);
}

export async function getProcessMemoryMb(processId: number): Promise<number> {
  const kilobytes = await (process.platform === 'win32' ? readWindowsMemory(processId) : readUnixMemory(processId));
  return kilobytes / KB_PER_MB;
}
