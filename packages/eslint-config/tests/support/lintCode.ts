import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { config } from '../../src/index.ts';

const REPOSITORY_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const eslint = new ESLint({ cwd: REPOSITORY_ROOT, overrideConfigFile: true, overrideConfig: config as Linter.Config[] });

export const EXISTING_FILES = {
  source: 'backend/src/app.ts',
  logger: 'backend/src/config/logger.ts',
  environment: 'backend/src/config/environment.ts',
  test: 'backend/tests/unit/logger.test.ts',
  component: 'frontend/src/view/HomeView.tsx',
};

export async function findBrokenRules(code: string, filePath = EXISTING_FILES.source): Promise<string[]> {
  const results = await eslint.lintText(code, { filePath: `${REPOSITORY_ROOT}${filePath}` });
  return results.flatMap(({ messages }) => messages.map(({ ruleId, message }) => ruleId ?? message));
}
