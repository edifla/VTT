import { basename, dirname, join } from 'node:path';
import { listUnfinishedBackups } from './backupData.js';
import { listFolder, removeOrReport } from './folderData.js';

const UUID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
const UNFINISHED_FILE = new RegExp(`^(?:world|scene|sessions)\\.json\\.${UUID}\\.tmp$`);
const UNFINISHED_WORLD = new RegExp(`^(.+)\\.${UUID}\\.tmp$`);

export async function removeUnfinished(worldPath: string): Promise<void> {
  const worldsPath = dirname(worldPath);
  const files = (await listFolder(worldPath)).filter((name) => UNFINISHED_FILE.test(name));
  const worlds = (await listFolder(worldsPath)).filter((name) => UNFINISHED_WORLD.exec(name)?.at(1) === basename(worldPath));
  const paths = [...files.map((name) => join(worldPath, name)), ...worlds.map((name) => join(worldsPath, name))];
  const backups = await listUnfinishedBackups(worldPath);
  await Promise.all([...paths, ...backups].map(removeOrReport));
}
