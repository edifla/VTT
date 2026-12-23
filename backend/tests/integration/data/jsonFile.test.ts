import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { DamagedFileError, readJson, writeJsonAtomically } from '../../../src/data/jsonFile.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

const ENDLESS_WRITER = fileURLToPath(new URL('../../support/endlessWriter.ts', import.meta.url));
const schema = z.object({ turn: z.number() });

describe('JSON files', () => {
  const inFolder = useTemporaryFolder();

  it('reads back what was written', async () => {
    await writeJsonAtomically(inFolder('a.json'), { turn: 1, name: 'Sessão às 20h' });

    const text = await readFile(inFolder('a.json'), 'utf8');

    expect(JSON.parse(text)).toEqual({ turn: 1, name: 'Sessão às 20h' });
    expect(await readdir(inFolder())).toEqual(['a.json']);
  });

  it('finds nothing when the file does not exist', async () => {
    expect(await readJson({ path: inFolder('a.json'), schema })).toBeNull();
  });

  it.each(['', '{"turn": 1', '{"turn": "one"}', 'null', '\0\0\0\0'])('refuses damaged content: %j', async (text) => {
    await writeFile(inFolder('a.json'), text);

    const read = readJson({ path: inFolder('a.json'), schema });

    await expect(read).rejects.toBeInstanceOf(DamagedFileError);
  });

  it('keeps the previous file and leaves no residue when the write fails', async () => {
    await mkdir(inFolder('a.json', 'content'), { recursive: true });

    const write = writeJsonAtomically(inFolder('a.json'), { turn: 2 });

    await expect(write).rejects.toThrow();
    expect(await readdir(inFolder())).toEqual(['a.json']);
  });

  it.each([5, 15, 30, 60])('is never left incomplete when the process dies after %i ms', async (delay) => {
    const path = inFolder('a.json');
    const writer = spawn(process.execPath, ['--conditions=@vtt/source', ENDLESS_WRITER, path]);
    await once(writer.stdout, 'data');

    await wait(delay);
    writer.kill('SIGKILL');
    await once(writer, 'exit');

    const content = JSON.parse(await readFile(path, 'utf8')) as { turn: number; end: number };
    expect(content.end).toBe(content.turn);
  });
});
