import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getProcessMemoryMb } from '../../scripts/processMemory.ts';

const PROMISIFIED = vi.hoisted(() => Symbol.for('nodejs.util.promisify.custom'));
const execute = vi.hoisted(() => vi.fn<(file: string, args: string[]) => Promise<{ stdout: string }>>());
vi.mock('node:child_process', () => ({ execFile: Object.assign(() => undefined, { [PROMISIFIED]: execute }) }));

describe('getProcessMemoryMb', () => {
  beforeEach(() => execute.mockReset());
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    { language: 'Portuguese', memory: '123.904 K', expected: 121 },
    { language: 'English', memory: '123,904 K', expected: 121 },
    { language: 'Portuguese, above 1 GB', memory: '1.258.291 K', expected: 1228.8 },
    { language: 'English, without separator', memory: '512 K', expected: 0.5 },
  ])('reads the memory of a process on Windows in $language', async ({ memory, expected }) => {
    vi.stubGlobal('process', { ...process, platform: 'win32' });
    execute.mockResolvedValue({ stdout: `"chrome.exe","4321","Console","1","${memory}"\r\n` });

    const memoryMb = await getProcessMemoryMb(4321);

    expect(memoryMb).toBeCloseTo(expected);
    expect(execute).toHaveBeenCalledWith('tasklist', ['/FI', 'PID eq 4321', '/FO', 'CSV', '/NH']);
  });

  it.each([
    'INFORMAÇÕES: nenhuma tarefa em execução corresponde aos critérios especificados.\r\n',
    'INFO: No tasks are running which match the specified criteria.\r\n',
  ])('fails when Windows does not find the process: %s', async (output) => {
    vi.stubGlobal('process', { ...process, platform: 'win32' });
    execute.mockResolvedValue({ stdout: output });

    const memory = getProcessMemoryMb(4321);

    await expect(memory).rejects.toThrow('Could not read the memory of the process');
  });

  it.each(['linux', 'darwin'])('reads the memory of a process on %s', async (platform) => {
    vi.stubGlobal('process', { ...process, platform });
    execute.mockResolvedValue({ stdout: ' 123904\n' });

    const memoryMb = await getProcessMemoryMb(4321);

    expect(memoryMb).toBe(121);
    expect(execute).toHaveBeenCalledWith('ps', ['-o', 'rss=', '-p', '4321']);
  });
});
