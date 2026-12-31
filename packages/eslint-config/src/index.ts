import { fileURLToPath } from 'node:url';
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import type { ConfigArray } from 'typescript-eslint';
import { dependencies } from './configs/dependencies.ts';
import { exceptions } from './configs/exceptions.ts';
import { imports } from './configs/imports.ts';
import { react } from './configs/react.ts';
import { standards } from './configs/standards.ts';

const REPOSITORY_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const THIRD_PARTY_SKILL = '.claude/skills/impeccable/';

export const config: ConfigArray = [
  { ignores: ['**/dist/', '**/coverage/', '**/playwright-report/', '**/test-results/', THIRD_PARTY_SKILL] },
  { linterOptions: { noInlineConfig: true } },
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  { languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: REPOSITORY_ROOT } } },
  ...standards,
  ...imports,
  ...dependencies,
  ...react,
  ...exceptions,
];
