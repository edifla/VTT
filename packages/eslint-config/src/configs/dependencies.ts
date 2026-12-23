import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ConfigArray } from 'typescript-eslint';

const REPOSITORY_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const DELIVERED_CODE = 'src/**/*.{ts,tsx}';
const RULE = 'import-x/no-extraneous-dependencies';

function listWorkspaces(): string[] {
  const { workspaces } = JSON.parse(readFileSync(join(REPOSITORY_ROOT, 'package.json'), 'utf8')) as { workspaces: string[] };
  return globSync(workspaces.map((pattern) => `${pattern}/package.json`), { cwd: REPOSITORY_ROOT }).map((file) =>
    file.replaceAll('\\', '/').replace('/package.json', ''),
  );
}

function createConfig(workspace: string): ConfigArray {
  const ownFolder = join(REPOSITORY_ROOT, workspace);
  return [
    {
      files: [`${workspace}/**/*.{ts,tsx}`],
      rules: { [RULE]: ['error', { packageDir: [ownFolder, REPOSITORY_ROOT], includeTypes: true }] },
    },
    {
      files: [`${workspace}/${DELIVERED_CODE}`],
      ignores: ['packages/eslint-config/**'],
      rules: { [RULE]: ['error', { packageDir: ownFolder, devDependencies: false, includeTypes: true }] },
    },
  ];
}

export const dependencies: ConfigArray = listWorkspaces().flatMap(createConfig);
