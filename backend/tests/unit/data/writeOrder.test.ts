import { open, rename } from 'node:fs/promises';
import { expect, it, vi } from 'vitest';
import { writeJsonAtomically } from '../../../src/data/jsonFile.js';

vi.mock('node:fs/promises', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  open: vi.fn(),
  rename: vi.fn(),
}));

it('sends the content to the disk before it replaces the file', async () => {
  const calls: string[] = [];
  function record(name: string): () => Promise<void> {
    return () => {
      calls.push(name);
      return Promise.resolve();
    };
  }
  const file = { writeFile: record('writeFile'), sync: record('sync'), close: record('close') };
  vi.mocked(open).mockResolvedValue(file as never);
  vi.mocked(rename).mockImplementation(record('rename'));

  await writeJsonAtomically('scene.json', { turn: 1 });

  expect(calls).toEqual(['writeFile', 'sync', 'close', 'rename']);
});
