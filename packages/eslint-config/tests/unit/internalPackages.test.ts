import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { packageResolver } from '../../src/configs/imports.ts';
import { EXISTING_FILES, findBrokenRules } from '../support/lintCode.ts';

const REPOSITORY_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const IMPORT_SHARED = "export { TABLE_PATH } from '@vtt/shared';";
const RULE = 'import-x/no-extraneous-dependencies';

describe('packages of this repository', () => {
  it.each(['packages/geometry/src/index.ts', 'benchmark/src/main.ts', 'e2e/playwright.config.ts'])(
    'rejects one that is not declared in %s',
    async (file) => {
      const broken = await findBrokenRules(IMPORT_SHARED, file);

      expect(broken).toContain(RULE);
    },
  );

  it('accepts one that is declared', async () => {
    const broken = await findBrokenRules(IMPORT_SHARED, EXISTING_FILES.source);

    expect(broken).toEqual([]);
  });

  it('are found in the source, so that the lint does not depend on a build', () => {
    const resolved = packageResolver.resolve('@vtt/shared', `${REPOSITORY_ROOT}${EXISTING_FILES.source}`);

    expect(resolved).toEqual({ found: true, path: fileURLToPath(new URL('packages/shared/src/index.ts', `file://${REPOSITORY_ROOT}`)) });
  });
});
