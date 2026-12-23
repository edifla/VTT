import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function readFolder(folder: string): Promise<Record<string, string>> {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const contents = entries.map(async (entry): Promise<[string, string]> => {
    const path = join(entry.parentPath, entry.name);
    return [path, entry.isDirectory() ? 'folder' : await readFile(path, 'utf8')];
  });
  return Object.fromEntries(await Promise.all(contents));
}
